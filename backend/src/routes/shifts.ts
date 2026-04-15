import { Router, Response } from 'express';
import { authMiddleware, AuthRequest, requireRole } from '../middleware/auth';
import { getTenantIO } from '../socket';

const router = Router();
router.use(authMiddleware);

// GET /api/shifts/active — turnos activos (manager ve todos, waiter el suyo)
router.get('/active', (req: AuthRequest, res: Response): void => {
  const user = req.user!;
  if (user.role === 'manager' || user.role === 'cook') {
    res.json(req.store.getActiveShifts());
  } else {
    res.json(req.store.getActiveShiftsForWaiter(user.id));
  }
});

// GET /api/shifts/my — solo turnos del mesero actual
router.get('/my', (req: AuthRequest, res: Response): void => {
  res.json(req.store.getActiveShiftsForWaiter(req.user!.id));
});

// POST /api/shifts/start — iniciar turno (manager)
router.post('/start', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const { waiterId, sectorId } = req.body ?? {};
  if (!waiterId || !sectorId) {
    res.status(400).json({ error: 'waiterId y sectorId son requeridos' });
    return;
  }
  const shift = req.store.startShift({ waiterId, sectorId });
  getTenantIO(req.tenantSlug).to('waiters').emit('shifts:updated', {
    shifts: req.store.getActiveShifts(),
  });
  res.status(201).json(shift);
});

// POST /api/shifts/:id/end — terminar turno (manager)
router.post('/:id/end', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  req.store.endShift(req.params.id);
  getTenantIO(req.tenantSlug).to('waiters').emit('shifts:updated', {
    shifts: req.store.getActiveShifts(),
  });
  res.json({ ok: true });
});

export default router;
