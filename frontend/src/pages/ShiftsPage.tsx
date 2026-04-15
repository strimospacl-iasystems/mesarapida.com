import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, X, Clock, UserCheck, StopCircle } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../hooks/useToast';

interface Sector { id: string; name: string; color: string }
interface Waiter  { id: string; name: string; role: string }
interface Shift   { id: string; waiter_id: string; sector_id: string; started_at: string; waiter_name: string; sector_name: string; sector_color: string }

function elapsed(started_at: string): string {
  const mins = Math.floor((Date.now() - new Date(started_at).getTime()) / 60000);
  if (mins < 60) return `${mins} min`;
  return `${Math.floor(mins/60)}h ${mins%60}m`;
}

export default function ShiftsPage() {
  const navigate   = useNavigate();
  const toast      = useToast();
  const [shifts,   setShifts]   = useState<Shift[]>([]);
  const [sectors,  setSectors]  = useState<Sector[]>([]);
  const [waiters,  setWaiters]  = useState<Waiter[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form,     setForm]     = useState({ waiterId: '', sectorId: '' });
  const [loading,  setLoading]  = useState(false);

  const load = async () => {
    const [sh, se, wa] = await Promise.all([
      api.get('/shifts/active').then(r => r.data),
      api.get('/sectors').then(r => r.data),
      api.get('/users').then(r => r.data.filter((u: Waiter) => u.role === 'waiter')),
    ]);
    setShifts(sh);
    setSectors(se);
    setWaiters(wa);
  };

  useEffect(() => { load(); }, []);

  const handleStart = async () => {
    if (!form.waiterId || !form.sectorId) { toast.error('Selecciona mesero y sector'); return; }
    setLoading(true);
    try {
      await api.post('/shifts/start', { waiterId: form.waiterId, sectorId: form.sectorId });
      setShowForm(false);
      setForm({ waiterId: '', sectorId: '' });
      await load();
      toast.success('Turno iniciado');
    } catch { toast.error('Error al iniciar turno'); }
    finally { setLoading(false); }
  };

  const handleEnd = async (id: string, waiterName: string) => {
    if (!confirm(`¿Terminar el turno de ${waiterName}?`)) return;
    await api.post(`/shifts/${id}/end`);
    await load();
    toast.success('Turno terminado');
  };

  return (
    <div className="min-h-screen pb-10" style={{ background: 'var(--bg-base)' }}>
      <div className="banner-metallic-teal text-white px-5 py-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate('/gerente')} className="text-teal-200 text-lg">←</button>
        <UserCheck size={18} />
        <h1 className="font-semibold text-lg tracking-tight flex-1">Turnos Activos</h1>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 rounded-xl px-3 py-1.5 text-sm transition-all">
          <Plus size={14} /> Iniciar turno
        </button>
      </div>

      <div className="px-4 py-5 space-y-4 max-w-2xl mx-auto">

        {shifts.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <Clock size={36} className="mx-auto t-muted mb-3 opacity-30" />
            <p className="t-muted text-sm">No hay turnos activos</p>
            <p className="t-muted text-xs mt-1">Inicia un turno para asignar un mesero a un sector del local</p>
            <button onClick={() => setShowForm(true)} className="btn-accent mt-4 px-5 py-2.5 text-sm flex items-center gap-2 mx-auto">
              <Plus size={14} /> Iniciar primer turno
            </button>
          </div>
        ) : (
          shifts.map(shift => (
            <div key={shift.id} className="glass-card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                   style={{ background: shift.sector_color }}>
                {shift.sector_name[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold t-primary text-sm">{shift.waiter_name}</p>
                <p className="text-xs t-muted">
                  <span className="font-medium" style={{ color: shift.sector_color }}>{shift.sector_name}</span>
                  {' · '}
                  <Clock size={10} className="inline" /> {elapsed(shift.started_at)}
                </p>
              </div>
              <button
                onClick={() => handleEnd(shift.id, shift.waiter_name)}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors"
                title="Terminar turno"
              >
                <StopCircle size={14} />
                Terminar
              </button>
            </div>
          ))
        )}

        {/* Info sectores */}
        {sectors.length > 0 && (
          <div className="glass-card p-4">
            <p className="text-xs font-semibold t-muted uppercase tracking-wider mb-2">Sectores disponibles</p>
            <div className="flex flex-wrap gap-2">
              {sectors.map(s => (
                <span key={s.id} className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg"
                      style={{ background: `${s.color}18`, color: s.color, border: `1px solid ${s.color}40` }}>
                  <span className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
              ))}
            </div>
            <button onClick={() => navigate('/gerente/sectores')} className="mt-3 text-xs t-muted hover:t-primary transition-colors underline">
              Gestionar sectores →
            </button>
          </div>
        )}
      </div>

      {/* Modal nuevo turno */}
      {showForm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
             onMouseDown={e => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-sm rounded-2xl p-5 space-y-4"
               style={{ background: 'var(--bg-surface-strong)', border: '1px solid var(--border-strong)' }}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold t-primary">Iniciar turno</h3>
              <button onClick={() => setShowForm(false)} className="t-muted"><X size={16} /></button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs t-muted block mb-1">Mesero</label>
                <select
                  className="input-glass w-full"
                  value={form.waiterId}
                  onChange={e => setForm(f => ({ ...f, waiterId: e.target.value }))}
                >
                  <option value="">Seleccionar mesero...</option>
                  {waiters.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs t-muted block mb-1">Sector</label>
                <select
                  className="input-glass w-full"
                  value={form.sectorId}
                  onChange={e => setForm(f => ({ ...f, sectorId: e.target.value }))}
                >
                  <option value="">Seleccionar sector...</option>
                  {sectors.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                {sectors.length === 0 && (
                  <p className="text-xs text-amber-500 mt-1">
                    No hay sectores. <button onClick={() => navigate('/gerente/sectores')} className="underline">Crear uno →</button>
                  </p>
                )}
              </div>
            </div>

            <div className="flex gap-2">
              <button onClick={handleStart} disabled={loading || !form.waiterId || !form.sectorId} className="btn-accent flex-1 text-sm disabled:opacity-50">
                {loading ? 'Iniciando...' : 'Iniciar turno'}
              </button>
              <button onClick={() => setShowForm(false)} className="btn-ghost px-4 text-sm">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
