import { useEffect, useState } from 'react';
import { CreditCard, Calendar, CheckCircle, AlertTriangle, Clock, RefreshCw } from 'lucide-react';
import api from '../services/api';

interface AccountInfo {
  slug:                string;
  status:              'active' | 'suspended' | 'trial';
  subscription_status: string | null;
  trial_ends_at:       string | null;
  created_at:          string;
  plan:                string;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('es-CL', { year: 'numeric', month: 'long', day: 'numeric' });
}

function daysLeft(iso: string): number {
  return Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function AccountPage() {
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<AccountInfo>('/account')
      .then(r => setAccount(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statusConfig = {
    active:    { icon: <CheckCircle size={18} className="text-emerald-400" />, label: 'Activa', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    trial:     { icon: <Clock size={18} className="text-amber-400" />,        label: 'Período de prueba', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    suspended: { icon: <AlertTriangle size={18} className="text-red-400" />,  label: 'Suspendida', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  };

  const cfg = account ? statusConfig[account.status] : null;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
             style={{ background: 'linear-gradient(135deg, rgba(5,150,105,0.15), rgba(16,185,129,0.2))' }}>
          <CreditCard size={20} className="text-emerald-400" />
        </div>
        <div>
          <h1 className="text-xl font-semibold t-primary">Mi Cuenta</h1>
          <p className="text-xs t-muted font-light">Suscripción y facturación</p>
        </div>
      </div>

      {loading ? (
        <div className="glass-card p-8 text-center t-muted text-sm">
          <RefreshCw size={20} className="mx-auto mb-2 animate-spin" />
          Cargando información...
        </div>
      ) : !account ? (
        <div className="glass-card p-8 text-center t-muted text-sm">
          No se pudo cargar la información de cuenta
        </div>
      ) : (
        <>
          {/* Plan actual */}
          <div data-onboarding-id="account-status" className="glass-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium t-muted uppercase tracking-wider">Plan actual</p>
              {cfg && (
                <span className={`text-xs font-medium px-2.5 py-1 rounded-lg border ${cfg.color} flex items-center gap-1.5`}>
                  {cfg.icon}
                  {cfg.label}
                </span>
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                   style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}>
                🍽️
              </div>
              <div>
                <p className="text-xl font-semibold t-primary">{account.plan}</p>
                <p className="text-sm t-muted font-light">MESARAPIDA.COM</p>
              </div>
            </div>
          </div>

          {/* Trial warning */}
          {account.status === 'trial' && account.trial_ends_at && (
            <div className="rounded-xl p-4 flex items-start gap-3"
                 style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <Clock size={18} className="text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-amber-400">Período de prueba activo</p>
                <p className="text-xs t-muted mt-0.5">
                  Quedan <strong>{Math.max(0, daysLeft(account.trial_ends_at))} días</strong> — vence el {formatDate(account.trial_ends_at)}
                </p>
              </div>
            </div>
          )}

          {/* Suspended warning */}
          {account.status === 'suspended' && (
            <div className="rounded-xl p-4 flex items-start gap-3"
                 style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-400">Cuenta suspendida</p>
                <p className="text-xs t-muted mt-0.5">Renueva tu suscripción para continuar usando el servicio</p>
              </div>
            </div>
          )}

          {/* Detalles */}
          <div className="glass-card p-5 space-y-3">
            <p className="text-sm font-medium t-muted uppercase tracking-wider mb-4">Detalles</p>

            <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2 t-muted text-sm">
                <Calendar size={14} />
                Miembro desde
              </div>
              <span className="text-sm t-primary">{formatDate(account.created_at)}</span>
            </div>

            <div className="flex items-center justify-between py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
              <span className="t-muted text-sm">Identificador</span>
              <span className="text-sm t-primary font-mono">{account.slug}</span>
            </div>

            {account.subscription_status && (
              <div className="flex items-center justify-between py-2.5">
                <span className="t-muted text-sm">Estado de pago</span>
                <span className="text-sm t-primary capitalize">{account.subscription_status}</span>
              </div>
            )}
          </div>

          {/* Acciones */}
          <div className="glass-card p-5 space-y-3">
            <p className="text-sm font-medium t-muted uppercase tracking-wider mb-4">Gestión</p>
            <p className="text-xs t-muted">
              Para renovar tu plan o cambiar de suscripción, contacta a nuestro equipo o accede al portal de pagos.
            </p>
            <a
              href="mailto:soporte@mesarapida.com"
              className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-medium text-white transition-all"
              style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 4px 12px rgba(16,185,129,0.25)' }}
            >
              Contactar soporte
            </a>
          </div>
        </>
      )}
    </div>
  );
}
