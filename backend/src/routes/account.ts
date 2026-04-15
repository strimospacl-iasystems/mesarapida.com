import { Router, Response } from 'express';
import { authMiddleware, AuthRequest, requireRole } from '../middleware/auth';
import { masterStore } from '../db/masterDatabase';

const router = Router();
router.use(authMiddleware);

// GET /api/account — información de la suscripción del tenant actual (solo manager)
router.get('/', requireRole('manager'), (req: AuthRequest, res: Response): void => {
  const tenant = masterStore.getTenantBySlug(req.tenantSlug);
  if (!tenant) {
    res.status(404).json({ error: 'Tenant no encontrado' });
    return;
  }

  const subscriptionStatus =
    tenant.dodo_subscription_status ?? tenant.flow_subscription_status ?? null;

  res.json({
    slug:               tenant.slug,
    status:             tenant.status,
    subscription_status: subscriptionStatus,
    trial_ends_at:      tenant.trial_ends_at ?? null,
    created_at:         tenant.created_at,
    plan:               'Profesional',
  });
});

export default router;
