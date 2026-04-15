import { Router, Response } from 'express';
import { authMiddleware, AuthRequest, requireRole } from '../middleware/auth';
import { getTenantIO } from '../socket';

const router = Router();
router.use(authMiddleware);

// GET /api/sectors — todos los sectores (cualquier rol autenticado)
router.get('/', (req: AuthRequest, res: Response): void => {
  res.json(req.store.getSectors());
});

// POST /api/sectors — crear sector (manager)
router.post('/', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const { name, color } = req.body ?? {};
  if (!name?.trim()) { res.status(400).json({ error: 'El nombre es requerido' }); return; }
  const sector = req.store.createSector({ name: name.trim(), color: color ?? '#10b981' });
  getTenantIO(req.tenantSlug).emit('sectors:updated', { sectors: req.store.getSectors() });
  res.status(201).json(sector);
});

// PATCH /api/sectors/:id — editar sector (manager)
router.patch('/:id', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const { name, color } = req.body ?? {};
  const updated = req.store.updateSector(req.params.id, { name, color });
  if (!updated) { res.status(404).json({ error: 'Sector no encontrado' }); return; }
  getTenantIO(req.tenantSlug).emit('sectors:updated', { sectors: req.store.getSectors() });
  res.json(updated);
});

// DELETE /api/sectors/:id — eliminar sector (manager)
router.delete('/:id', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const sector = req.store.getSectorById(req.params.id);
  if (!sector) { res.status(404).json({ error: 'Sector no encontrado' }); return; }
  req.store.deleteSector(req.params.id);
  getTenantIO(req.tenantSlug).emit('sectors:updated', { sectors: req.store.getSectors() });
  res.json({ ok: true });
});

// POST /api/sectors/:id/tables — asignar mesas a sector (manager)
router.post('/:id/tables', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const { tableIds } = req.body ?? {};
  if (!Array.isArray(tableIds)) { res.status(400).json({ error: 'tableIds debe ser un array' }); return; }
  const sector = req.store.getSectorById(req.params.id);
  if (!sector) { res.status(404).json({ error: 'Sector no encontrado' }); return; }
  req.store.assignTablesToSector(req.params.id, tableIds);
  const tables = req.store.getTables();
  getTenantIO(req.tenantSlug).emit('tables:updated', { tables });
  res.json({ tables });
});

// DELETE /api/sectors/:id/tables — desasignar mesas de sector (manager)
router.delete('/:id/tables', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const { tableIds } = req.body ?? {};
  if (!Array.isArray(tableIds)) { res.status(400).json({ error: 'tableIds debe ser un array' }); return; }
  req.store.unassignTablesFromSector(tableIds);
  const tables = req.store.getTables();
  getTenantIO(req.tenantSlug).emit('tables:updated', { tables });
  res.json({ tables });
});

export default router;
