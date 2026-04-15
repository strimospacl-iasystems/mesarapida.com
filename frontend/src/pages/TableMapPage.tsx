import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Table } from '../types';
import GlassCard from '../components/ui/GlassCard';
import StatusBadge from '../components/ui/StatusBadge';
import { Clock, Users, User, Settings, Receipt, LayoutGrid, X, QrCode } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import QRCode from 'react-qr-code';

interface Shift  { id: string; sector_name: string; sector_color: string }
interface Sector { id: string; name: string; color: string }

function elapsedMins(iso?: string): number | null {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
}

function formatTime(mins: number): string {
  if (mins < 1) return 'ahora';
  if (mins < 60) return `${mins}min`;
  return `${Math.floor(mins / 60)}h ${mins % 60}min`;
}

export default function TableMapPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const {
    tables, fetchTables, fetchMenu, fetchWaiters,
    user, waiters, readyTableIds, clearReadyTable,
    urgencyMinutes, setUrgencyMinutes,
  } = useAppStore();

  const [showSettings, setShowSettings] = useState(false);
  const [settingsValue, setSettingsValue] = useState(String(urgencyMinutes));
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [setupCount, setSetupCount] = useState('10');
  const [setupLoading, setSetupLoading] = useState(false);
  const [qrTable, setQrTable] = useState<Table | null>(null);
  const [myShifts, setMyShifts] = useState<Shift[]>([]);
  const [sectors,  setSectors]  = useState<Sector[]>([]);

  useEffect(() => { fetchTables(); fetchMenu(); fetchWaiters(); }, []);

  useEffect(() => {
    api.get('/sectors').then(r => setSectors(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (user?.role === 'waiter') {
      api.get('/shifts/my').then(r => setMyShifts(r.data)).catch(() => {});
    }
  }, [user]);

  // Audio al llegar pedido listo
  useEffect(() => {
    if (readyTableIds.length === 0) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
      osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 0.5);
    } catch {}
  }, [readyTableIds.length]);

  const handleTable = (table: Table) => {
    if (readyTableIds.includes(table.id)) clearReadyTable(table.id);
    navigate(`/mesas/${table.id}/pedido`);
  };

  const waiterFirstName = (id?: string | null): string | null => {
    if (!id) return null;
    const w = waiters.find(w => w.id === id);
    return w ? w.name.split(' ')[0] : null;
  };

  // Mesero ve SOLO sus mesas; gerente ve todas
  const visibleTables = user?.role === 'waiter'
    ? tables.filter(t => t.assigned_waiter_id === user.id)
    : tables;

  // Orden por número de mesa (posición física definida por el gerente)
  const sortedTables = [...visibleTables].sort((a, b) => a.number - b.number);

  const free        = visibleTables.filter(t => t.status === 'free').length;
  const occupied    = visibleTables.filter(t => t.status !== 'free').length;
  const readyCount  = visibleTables.filter(t => t.status === 'ready').length;
  const billingCount = visibleTables.filter(t => t.status === 'billing').length;

  const handleSaveThreshold = () => {
    const v = parseInt(settingsValue, 10);
    if (!isNaN(v) && v >= 5) setUrgencyMinutes(v);
    setShowSettings(false);
  };

  function getQrUrl(tableNumber: number): string {
    const hostname = window.location.hostname;
    const slug = (hostname === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(hostname))
      ? 'demo'
      : hostname.split('.').length >= 3 ? hostname.split('.')[0] : 'demo';
    const base = `${window.location.protocol}//${window.location.host}`;
    return `${base}/menu/${slug}?mesa=${tableNumber}`;
  }

  const handleSetupTables = async () => {
    const count = parseInt(setupCount, 10);
    if (!count || count < 1 || count > 100) return;
    setSetupLoading(true);
    try {
      await api.post('/tables/setup', { count });
      await fetchTables();
      toast.success(`${count} mesa${count !== 1 ? 's' : ''} configurada${count !== 1 ? 's' : ''} correctamente`);
      setShowSetupModal(false);
    } catch (err: any) {
      toast.error(err.message ?? 'Error al configurar mesas');
    } finally {
      setSetupLoading(false);
    }
  };

  const topBar: Record<string, string> = {
    occupied: 'bg-red-500',
    ready:    'bg-accent shadow-[0_0_10px_rgba(16,185,129,0.3)]',
    served:   'bg-blue-500',
    billing:  'bg-amber-400',
  };

  const numberColor: Record<string, string> = {
    free:     't-faint',
    occupied: 'text-red-400',
    ready:    'text-accent-light',
    served:   'text-blue-400',
    billing:  'text-amber-400',
  };

  return (
    <div>
      {/* Header */}
      <div data-onboarding-id="mesas-header" className="flex justify-between items-center mb-4">
        <div>
          <h1 className="text-2xl font-bold">Mesas</h1>
          <p className="t-secondary text-sm mt-1">
            {occupied} ocupada{occupied !== 1 ? 's' : ''} · {free} libre{free !== 1 ? 's' : ''}
            {readyCount > 0 && (
              <span className="text-accent ml-1">· {readyCount} lista{readyCount !== 1 ? 's' : ''}</span>
            )}
            {billingCount > 0 && (
              <span className="text-amber-400 ml-1 font-medium">· {billingCount} pide{billingCount !== 1 ? 'n' : ''} cuenta</span>
            )}
          </p>
        </div>
        {user?.role === 'manager' && (
          <div className="flex items-center gap-2">
            <button
              data-onboarding-id="setup-tables-btn"
              onClick={() => setShowSetupModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium t-muted hover:t-primary transition-all"
              style={{ border: '1px solid var(--border)' }}
              title="Configurar número de mesas"
            >
              <LayoutGrid size={14} />
              Configurar mesas
            </button>
            <button
              onClick={() => { setShowSettings(s => !s); setSettingsValue(String(urgencyMinutes)); }}
              className="btn-ghost !p-2"
              title="Configurar alerta de tiempo"
            >
              <Settings size={18} className={showSettings ? 'text-accent' : 't-muted'} />
            </button>
          </div>
        )}
      </div>

      {/* Panel de configuración (solo gerente) */}
      {showSettings && user?.role === 'manager' && (
        <div className="mb-5 glass rounded-xl p-4 border border-[var(--border-strong)]">
          <div className="flex items-center gap-2 mb-3">
            <Clock size={14} className="text-accent" />
            <span className="text-sm font-medium t-primary">Umbral de alerta por tiempo</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="5"
                max="180"
                value={settingsValue}
                onChange={e => setSettingsValue(e.target.value)}
                className="w-20 glass rounded-lg px-3 py-1.5 text-sm t-primary text-center border border-[var(--border)] focus:outline-none focus:border-accent"
              />
              <span className="text-sm t-muted">minutos</span>
            </div>
            <button onClick={handleSaveThreshold} className="btn-accent text-sm !py-1.5 !px-4">
              Guardar
            </button>
            <p className="text-[11px] t-muted w-full mt-1">
              El reloj de cada mesa se mostrará en rojo cuando supere este tiempo sin interacción
            </p>
          </div>
        </div>
      )}

      {/* Banner turno activo (mesero) */}
      {user?.role === 'waiter' && (
        <div className="mb-4">
          {myShifts.length > 0 ? (
            <div className="rounded-xl px-4 py-2.5 flex items-center gap-2 flex-wrap"
                 style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
              <span className="text-xs font-semibold text-accent">Turno activo:</span>
              {myShifts.map(s => (
                <span key={s.id} className="text-xs px-2 py-0.5 rounded-full font-medium"
                      style={{ background: `${s.sector_color}20`, color: s.sector_color, border: `1px solid ${s.sector_color}40` }}>
                  {s.sector_name}
                </span>
              ))}
            </div>
          ) : (
            <div className="rounded-xl px-4 py-2.5 flex items-center gap-2"
                 style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
              <span className="text-xs text-amber-400">⚠ Sin turno asignado — contacta al gerente</span>
            </div>
          )}
        </div>
      )}

      {/* Grilla de mesas */}
      <div data-onboarding-id="table-grid" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {sortedTables.map((table, idx) => {
          const mins            = elapsedMins(table.last_interaction_at);
          const hasNotification = readyTableIds.includes(table.id);
          const isBilling       = table.status === 'billing';
          const isUrgent        = mins !== null && mins >= urgencyMinutes && table.status !== 'free';
          const assignedName    = waiterFirstName(table.assigned_waiter_id);
          const tableSector     = (table as any).sector_id ? sectors.find(s => s.id === (table as any).sector_id) : null;

          return (
            <GlassCard
              key={table.id}
              {...(idx === 0 ? { 'data-onboarding-id': 'table-card-first' } : {})}
              className={`relative overflow-hidden text-center
                ${hasNotification ? 'animate-pulse' : ''}
                ${isBilling ? 'ring-2 ring-amber-400/50' : ''}
              `}
              glow={table.status === 'ready'}
              onClick={() => handleTable(table)}
            >
              {/* Barra de color superior por estado */}
              {topBar[table.status] && (
                <div className={`absolute top-0 left-0 right-0 h-[3px] ${topBar[table.status]}`} />
              )}

              {/* Banner de urgencia — pide cuenta */}
              {isBilling && (
                <div className="absolute top-[3px] left-0 right-0 bg-amber-400/15 border-b border-amber-400/25 py-0.5 flex items-center justify-center gap-1">
                  <Receipt size={9} className="text-amber-400" />
                  <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest">Pide cuenta</span>
                </div>
              )}

              {/* Contenido de la tarjeta */}
              <div>
                {/* Espaciador si hay banner de billing */}
                {isBilling && <div className="h-4" />}

                {/* Número de mesa */}
                <div className={`text-3xl font-bold mb-1 ${numberColor[table.status] ?? 't-faint'}`}>
                  {table.number}
                </div>

                {/* Capacidad */}
                <div className="flex items-center justify-center gap-1 mb-2.5">
                  <Users size={11} className="t-faint" />
                  <span className="text-[11px] t-secondary">{table.capacity} pers.</span>
                </div>

                {/* Estado */}
                <StatusBadge status={table.status} />

                {/* Mesero asignado */}
                {assignedName && (
                  <div className="flex items-center justify-center gap-1 mt-2">
                    <User size={10} className="t-faint" />
                    <span className="text-[10px] t-muted">{assignedName}</span>
                  </div>
                )}

                {/* Tiempo desde última interacción */}
                {mins !== null && table.status !== 'free' && (
                  <div className={`flex items-center justify-center gap-1 mt-1.5 ${isUrgent ? 'text-red-400' : 't-muted'}`}>
                    <Clock size={10} className={isUrgent ? 'text-red-400' : 't-faint'} />
                    <span className={`text-[10px] ${isUrgent ? 'font-semibold' : ''}`}>
                      {formatTime(mins)}
                    </span>
                  </div>
                )}

                {/* Badge sector */}
                {tableSector && (
                  <div className="mt-1.5 flex items-center justify-center">
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full"
                          style={{ background: `${tableSector.color}20`, color: tableSector.color }}>
                      {tableSector.name}
                    </span>
                  </div>
                )}

                {/* Notificación — pedido listo */}
                {hasNotification && (
                  <div className="mt-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/20 text-accent inline-block">
                    Listo para servir
                  </div>
                )}

                {/* Botón QR (solo manager) */}
                {user?.role === 'manager' && (
                  <button
                    onClick={e => { e.stopPropagation(); setQrTable(table); }}
                    className="mt-2 flex items-center justify-center gap-1 text-[10px] t-muted hover:t-primary w-full transition-colors"
                  >
                    <QrCode size={11} />
                    QR
                  </button>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Mensaje si el mesero no tiene mesas asignadas */}
      {user?.role === 'waiter' && sortedTables.length === 0 && (
        <div className="text-center py-16">
          <Users size={32} className="t-faint mx-auto mb-3" />
          <p className="t-muted text-sm">No tienes mesas asignadas</p>
          <p className="t-faint text-xs mt-1">Contacta al gerente para asignarte mesas</p>
        </div>
      )}

      {/* Mensaje si el gerente aún no configuró mesas */}
      {user?.role === 'manager' && tables.length === 0 && (
        <div className="text-center py-16">
          <LayoutGrid size={40} className="t-faint mx-auto mb-4" />
          <p className="t-primary font-medium mb-1">No hay mesas configuradas</p>
          <p className="t-muted text-sm mb-4">Define cuántas mesas tiene tu local para comenzar a operar</p>
          <button
            onClick={() => setShowSetupModal(true)}
            className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 4px 12px rgba(16,185,129,0.25)' }}
          >
            Configurar mesas ahora
          </button>
        </div>
      )}

      {/* Modal QR de mesa */}
      {qrTable && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)' }}
          onMouseDown={e => { if (e.target === e.currentTarget) setQrTable(null); }}
        >
          <div className="glass-card w-full max-w-xs p-6 space-y-4 text-center" onMouseDown={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold t-primary">QR Mesa {qrTable.number}</h2>
              <button onClick={() => setQrTable(null)} className="t-muted hover:t-primary transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="bg-white p-4 rounded-xl inline-block mx-auto">
              <QRCode value={getQrUrl(qrTable.number)} size={180} />
            </div>

            <p className="text-xs t-muted">El cliente escanea este código y puede hacer su pedido directamente</p>

            <a
              href={getQrUrl(qrTable.number)}
              target="_blank"
              rel="noreferrer"
              className="block text-xs text-accent hover:underline truncate"
            >
              {getQrUrl(qrTable.number)}
            </a>
          </div>
        </div>
      )}

      {/* Modal configuración de mesas */}
      {showSetupModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onMouseDown={e => { if (e.target === e.currentTarget) setShowSetupModal(false); }}
        >
          <div
            className="glass-card w-full max-w-sm p-6 space-y-5"
            onMouseDown={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                     style={{ background: 'linear-gradient(135deg, rgba(5,150,105,0.15), rgba(16,185,129,0.2))' }}>
                  <LayoutGrid size={18} className="text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold t-primary">Configurar mesas</h2>
                  <p className="text-xs t-muted">Se eliminarán las mesas actuales</p>
                </div>
              </div>
              <button onClick={() => setShowSetupModal(false)} className="t-muted hover:t-primary transition-colors">
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium t-muted uppercase tracking-wider">Número de mesas</label>
              <input
                type="number"
                min="1"
                max="100"
                value={setupCount}
                onChange={e => setSetupCount(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl text-sm bg-transparent t-primary text-center text-2xl font-bold"
                style={{ border: '1px solid var(--border)' }}
              />
              <p className="text-xs t-muted text-center">mesas numeradas del 1 al {setupCount || '?'}</p>
            </div>

            <div className="rounded-xl p-3 text-xs t-muted" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)' }}>
              ⚠️ Solo es posible reconfigurar si no hay mesas ocupadas actualmente.
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowSetupModal(false)}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium t-muted transition-all"
                style={{ border: '1px solid var(--border)' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleSetupTables}
                disabled={setupLoading || !setupCount || parseInt(setupCount) < 1}
                className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
              >
                {setupLoading ? 'Configurando...' : 'Configurar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
