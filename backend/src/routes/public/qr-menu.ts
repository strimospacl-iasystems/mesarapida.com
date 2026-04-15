/**
 * Rutas públicas para el menú QR (sin autenticación).
 * Accedidas desde la página pública que escanea el cliente.
 *
 * GET  /public/api/:slug/menu         → menú público del tenant
 * GET  /public/api/:slug/tables/:num  → verifica que la mesa existe
 * POST /public/api/:slug/orders       → crea pedido desde cliente
 */
import { Router, Request, Response } from 'express';
import { tenantPool } from '../../db/tenantPool';
import { masterStore } from '../../db/masterDatabase';
import { createStore } from '../../db/store';
import { getTenantIO } from '../../socket';

const router = Router({ mergeParams: true });

function getStore(slug: string) {
  const tenant = masterStore.getTenantBySlug(slug);
  if (!tenant || tenant.status === 'suspended') return null;
  const db = tenantPool.getDb(slug);
  return createStore(db);
}

// GET /public/api/:slug/menu
router.get('/menu', (req: Request, res: Response): void => {
  const store = getStore(req.params.slug);
  if (!store) { res.status(404).json({ error: 'Restaurante no encontrado' }); return; }

  const items = store.getMenuItems().filter(i => i.available);
  res.json({ items });
});

// GET /public/api/:slug/tables/:number
router.get('/tables/:number', (req: Request, res: Response): void => {
  const store = getStore(req.params.slug);
  if (!store) { res.status(404).json({ error: 'Restaurante no encontrado' }); return; }

  const tables = store.getTables();
  const table = tables.find(t => String(t.number) === req.params.number);
  if (!table) { res.status(404).json({ error: 'Mesa no encontrada' }); return; }

  res.json({ table: { id: table.id, number: table.number, status: table.status } });
});

// POST /public/api/:slug/orders — crea pedido desde el cliente QR
router.post('/orders', (req: Request, res: Response): void => {
  const store = getStore(req.params.slug);
  if (!store) { res.status(404).json({ error: 'Restaurante no encontrado' }); return; }

  const { table_number, items, customer_name } = req.body;

  if (!table_number || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Se requiere número de mesa e items del pedido' });
    return;
  }

  const tables = store.getTables();
  const table = tables.find(t => String(t.number) === String(table_number));
  if (!table) { res.status(404).json({ error: 'Mesa no encontrada' }); return; }

  // Validar que los items existen y están disponibles
  const menuItems = store.getMenuItems();
  const validItems: Array<{ menu_item_id: string; quantity: number; notes?: string }> = [];
  for (const item of items) {
    const mi = menuItems.find(m => m.id === item.menu_item_id && m.available);
    if (!mi) continue;
    validItems.push({
      menu_item_id: item.menu_item_id,
      quantity:     Math.max(1, Math.round(Number(item.quantity) || 1)),
      notes:        item.notes ?? '',
    });
  }

  if (validItems.length === 0) {
    res.status(400).json({ error: 'No se encontraron items válidos en el pedido' });
    return;
  }

  const db = store.getRawDb();

  // Crear orden con source='customer_qr' y status='pending_waiter'
  const orderId = `o${Date.now()}`;
  db.transaction(() => {
    db.prepare(
      `INSERT INTO orders (id, table_id, waiter_id, status, source, customer_name, created_at)
       VALUES (?, ?, '', 'pending_waiter', 'customer_qr', ?, datetime('now'))`
    ).run(orderId, table.id, customer_name ?? `Mesa ${table_number}`);

    for (const item of validItems) {
      const mi = menuItems.find(m => m.id === item.menu_item_id)!;
      db.prepare(
        `INSERT INTO order_items (id, order_id, menu_item_id, quantity, notes, status, effective_price, round)
         VALUES (?, ?, ?, ?, ?, 'pending', ?, 1)`
      ).run(`oi${Date.now()}${Math.random().toString(36).slice(2,6)}`, orderId, item.menu_item_id, item.quantity, item.notes ?? '', mi.price);
    }

    // Actualizar estado de mesa a occupied
    db.prepare("UPDATE tables SET status = 'occupied', last_interaction_at = datetime('now') WHERE id = ?").run(table.id);
  })();

  // Notificar al mesero via socket
  try {
    const io = getTenantIO(req.params.slug);
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    io.to('waiters').emit('order:customer_qr', { order, table });
  } catch {}

  res.status(201).json({ order_id: orderId, message: 'Pedido enviado correctamente' });
});

export default router;
