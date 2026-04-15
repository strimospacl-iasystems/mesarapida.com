import { Router, Response } from 'express';
import Anthropic from '@anthropic-ai/sdk';
import { authMiddleware, AuthRequest, requirePermission } from '../middleware/auth';
import { validate, createMenuItemSchema, updateMenuItemSchema } from '../schemas';

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const router = Router();
router.use(authMiddleware);

// GET /api/menu
router.get('/', (_req: AuthRequest, res: Response): void => {
  res.json(_req.store.getMenuItems());
});

// POST /api/menu
router.post('/', requirePermission('menu', 'create'), (req: AuthRequest, res: Response): void => {
  const v = validate(createMenuItemSchema, req.body);
  if (!v.success) { res.status(400).json({ error: v.error }); return; }
  res.status(201).json(req.store.createMenuItem(v.data));
});

// POST /api/menu/import-ai — analiza texto/URL con IA y extrae items del menú
router.post('/import-ai', requirePermission('menu', 'create'), async (req: AuthRequest, res: Response): Promise<void> => {
  const { text } = req.body;
  if (!text || typeof text !== 'string' || text.trim().length < 10) {
    res.status(400).json({ error: 'Se requiere texto del menú para analizar' });
    return;
  }

  try {
    const message = await anthropic.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `Analiza el siguiente texto de menú de restaurante y extrae todos los platos/bebidas disponibles.

Responde ÚNICAMENTE con un JSON válido (sin markdown, sin explicaciones) en este formato:
{
  "items": [
    {
      "name": "nombre del plato",
      "description": "descripción breve (máximo 80 caracteres)",
      "price": 12500,
      "category": "Entradas|Principales|Postres|Bebidas"
    }
  ]
}

Reglas:
- Los precios deben ser números enteros (en CLP, sin decimales)
- Si el precio no está claro, usa 0
- La categoría DEBE ser exactamente una de: Entradas, Principales, Postres, Bebidas
- Si hay ambigüedad en la categoría, elige la más apropiada
- Descripción en español, máximo 80 caracteres

Texto del menú:
${text.slice(0, 4000)}`,
      }],
    });

    const raw = (message.content[0] as any).text;
    let parsed: { items: any[] };
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Intento de extraer JSON si viene con texto extra
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) { res.status(500).json({ error: 'La IA no pudo procesar el menú. Intenta con un texto más claro.' }); return; }
      parsed = JSON.parse(match[0]);
    }

    const VALID_CATEGORIES = ['Entradas', 'Principales', 'Postres', 'Bebidas'];
    const items = (parsed.items ?? [])
      .filter((i: any) => i.name && typeof i.name === 'string')
      .map((i: any) => ({
        name:        String(i.name).slice(0, 100),
        description: String(i.description ?? '').slice(0, 200),
        price:       Math.max(0, Math.round(Number(i.price) || 0)),
        category:    VALID_CATEGORIES.includes(i.category) ? i.category : 'Principales',
        available:   true,
        stock:       null,
      }));

    res.json({ items });
  } catch (err: any) {
    res.status(500).json({ error: 'Error al analizar el menú con IA' });
  }
});

// POST /api/menu/bulk-create — crea múltiples items de menú de una vez (confirmación de importación IA)
router.post('/bulk-create', requirePermission('menu', 'create'), (req: AuthRequest, res: Response): void => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    res.status(400).json({ error: 'Se requiere un array de items' });
    return;
  }
  const created: any[] = [];
  for (const item of items) {
    const v = validate(createMenuItemSchema, item);
    if (v.success) {
      created.push(req.store.createMenuItem(v.data));
    }
  }
  res.status(201).json({ created: created.length, items: created });
});

// PATCH /api/menu/bulk — actualización masiva (disponibilidad o categoría)
router.patch('/bulk', requirePermission('menu', 'update'), (req: AuthRequest, res: Response): void => {
  const { ids, available, category } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: 'Se requiere un array de ids' });
    return;
  }
  const db = req.store.getRawDb();
  db.transaction(() => {
    for (const id of ids) {
      const fields: Record<string, any> = {};
      if (available !== undefined) fields.available = available ? 1 : 0;
      if (category !== undefined) fields.category = category;
      if (Object.keys(fields).length === 0) return;
      const sets = Object.keys(fields).map(k => `${k} = ?`).join(', ');
      db.prepare(`UPDATE menu_items SET ${sets} WHERE id = ?`).run(...Object.values(fields), id);
    }
  })();
  res.json({ updated: ids.length });
});

// DELETE /api/menu/bulk — eliminación masiva
router.delete('/bulk', requirePermission('menu', 'update'), (req: AuthRequest, res: Response): void => {
  const { ids } = req.body;
  if (!Array.isArray(ids) || ids.length === 0) {
    res.status(400).json({ error: 'Se requiere un array de ids' });
    return;
  }
  const db = req.store.getRawDb();
  const placeholders = ids.map(() => '?').join(',');
  db.prepare(`DELETE FROM menu_items WHERE id IN (${placeholders})`).run(...ids);
  res.json({ deleted: ids.length });
});

// PATCH /api/menu/:id
router.patch('/:id', requirePermission('menu', 'update'), (req: AuthRequest, res: Response): void => {
  const existing = req.store.getMenuItemById(req.params.id);
  if (!existing) { res.status(404).json({ error: 'Plato no encontrado' }); return; }
  const v = validate(updateMenuItemSchema, req.body);
  if (!v.success) { res.status(400).json({ error: v.error }); return; }
  const fields = { ...v.data };
  if (fields.stock !== undefined && fields.stock !== null && fields.available === undefined) {
    fields.available = fields.stock > 0;
  }
  res.json(req.store.updateMenuItem(req.params.id, fields));
});

export default router;
