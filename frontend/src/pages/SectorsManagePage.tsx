import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Check, LayoutGrid } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../hooks/useToast';

interface Sector { id: string; name: string; color: string }
interface Table  { id: string; number: number; sector_id?: string | null }

const COLORS = ['#10b981','#3b82f6','#f97316','#8b5cf6','#ef4444','#eab308','#06b6d4','#ec4899'];

export default function SectorsManagePage() {
  const navigate  = useNavigate();
  const toast     = useToast();
  const [sectors, setSectors]   = useState<Sector[]>([]);
  const [tables,  setTables]    = useState<Table[]>([]);
  const [form,    setForm]      = useState({ name: '', color: COLORS[0] });
  const [editing, setEditing]   = useState<Sector | null>(null);
  const [loading, setLoading]   = useState(false);
  const [assigningSector, setAssigningSector] = useState<Sector | null>(null);
  const [selectedTables, setSelectedTables]   = useState<Set<string>>(new Set());

  const load = async () => {
    const [s, t] = await Promise.all([
      api.get('/sectors').then(r => r.data),
      api.get('/tables').then(r => r.data),
    ]);
    setSectors(s);
    setTables(t);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    setLoading(true);
    try {
      await api.post('/sectors', form);
      setForm({ name: '', color: COLORS[0] });
      await load();
      toast.success('Sector creado');
    } catch { toast.error('Error al crear sector'); }
    finally { setLoading(false); }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    setLoading(true);
    try {
      await api.patch(`/sectors/${editing.id}`, { name: editing.name, color: editing.color });
      setEditing(null);
      await load();
      toast.success('Sector actualizado');
    } catch { toast.error('Error al actualizar'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Eliminar este sector? Las mesas quedarán sin sector.')) return;
    await api.delete(`/sectors/${id}`);
    await load();
    toast.success('Sector eliminado');
  };

  const openAssign = (sector: Sector) => {
    setAssigningSector(sector);
    const preSelected = new Set(tables.filter(t => t.sector_id === sector.id).map(t => t.id));
    setSelectedTables(preSelected);
  };

  const handleAssign = async () => {
    if (!assigningSector) return;
    setLoading(true);
    try {
      // Assign selected, unassign deselected that were previously in this sector
      await api.post(`/sectors/${assigningSector.id}/tables`, { tableIds: Array.from(selectedTables) });
      // Unassign previously assigned tables that are now deselected
      const prev = tables.filter(t => t.sector_id === assigningSector.id).map(t => t.id);
      const toUnassign = prev.filter(id => !selectedTables.has(id));
      if (toUnassign.length > 0) {
        await api.delete(`/sectors/${assigningSector.id}/tables`, { data: { tableIds: toUnassign } });
      }
      setAssigningSector(null);
      await load();
      toast.success('Mesas asignadas');
    } catch { toast.error('Error al asignar mesas'); }
    finally { setLoading(false); }
  };

  const tablesForSector = (sectorId: string) => tables.filter(t => t.sector_id === sectorId);
  const unassignedTables = tables.filter(t => !t.sector_id);

  return (
    <div className="min-h-screen pb-10" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <div className="banner-metallic-teal text-white px-5 py-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate('/gerente')} className="text-teal-200 text-lg">←</button>
        <LayoutGrid size={18} />
        <h1 className="font-semibold text-lg tracking-tight flex-1">Sectores del Local</h1>
      </div>

      <div className="px-4 py-5 space-y-6 max-w-2xl mx-auto">

        {/* Crear sector */}
        <div className="glass-card p-4">
          <h2 className="text-sm font-semibold t-primary mb-3">Nuevo Sector</h2>
          <div className="flex gap-2 mb-3">
            <input
              className="input-glass flex-1"
              placeholder="Ej: Terraza, Salón, Barra"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
            />
          </div>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs t-muted">Color:</span>
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => setForm(f => ({ ...f, color: c }))}
                className="w-6 h-6 rounded-full transition-transform"
                style={{
                  background: c,
                  transform: form.color === c ? 'scale(1.3)' : 'scale(1)',
                  boxShadow: form.color === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : 'none',
                }}
              />
            ))}
          </div>
          <button onClick={handleCreate} disabled={loading || !form.name.trim()} className="btn-accent px-4 py-2 text-sm flex items-center gap-1.5 disabled:opacity-50">
            <Plus size={14} /> Crear sector
          </button>
        </div>

        {/* Lista de sectores */}
        {sectors.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <LayoutGrid size={32} className="mx-auto t-muted mb-2 opacity-30" />
            <p className="t-muted text-sm">No hay sectores creados aún</p>
            <p className="t-muted text-xs mt-1">Los sectores te permiten agrupar mesas por zona del local</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sectors.map(sector => (
              <div key={sector.id} className="glass-card p-4">
                {editing?.id === sector.id ? (
                  <div className="space-y-2">
                    <input
                      className="input-glass w-full"
                      value={editing.name}
                      onChange={e => setEditing({ ...editing, name: e.target.value })}
                    />
                    <div className="flex gap-2">
                      {COLORS.map(c => (
                        <button key={c} onClick={() => setEditing({ ...editing, color: c })}
                          className="w-5 h-5 rounded-full" style={{ background: c, boxShadow: editing.color === c ? `0 0 0 2px ${c}` : 'none', outline: editing.color === c ? '2px solid white' : 'none' }} />
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={handleUpdate} disabled={loading} className="btn-accent text-xs px-3 py-1.5 flex items-center gap-1"><Check size={12} />Guardar</button>
                      <button onClick={() => setEditing(null)} className="btn-ghost text-xs px-3 py-1.5 flex items-center gap-1"><X size={12} />Cancelar</button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: sector.color }} />
                    <div className="flex-1">
                      <p className="font-semibold t-primary text-sm">{sector.name}</p>
                      <p className="text-xs t-muted">
                        {tablesForSector(sector.id).length > 0
                          ? `Mesas: ${tablesForSector(sector.id).map(t => t.number).sort((a,b)=>a-b).join(', ')}`
                          : 'Sin mesas asignadas'}
                      </p>
                    </div>
                    <div className="flex gap-1.5">
                      <button onClick={() => openAssign(sector)} className="btn-ghost !p-1.5 text-xs" title="Asignar mesas">
                        <LayoutGrid size={14} />
                      </button>
                      <button onClick={() => setEditing(sector)} className="btn-ghost !p-1.5" title="Editar">
                        <Pencil size={14} />
                      </button>
                      <button onClick={() => handleDelete(sector.id)} className="btn-ghost !p-1.5 hover:text-red-400" title="Eliminar">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Mesas sin sector */}
        {unassignedTables.length > 0 && (
          <div className="glass-card p-4">
            <p className="text-xs font-semibold t-muted uppercase tracking-wider mb-2">Sin sector asignado</p>
            <div className="flex flex-wrap gap-1.5">
              {unassignedTables.map(t => (
                <span key={t.id} className="text-xs px-2 py-1 rounded-lg t-muted" style={{ background: 'var(--bg-input)', border: '1px solid var(--border)' }}>
                  Mesa {t.number}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal asignar mesas */}
      {assigningSector && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4"
             onMouseDown={e => { if (e.target === e.currentTarget) setAssigningSector(null); }}>
          <div className="w-full max-w-md rounded-2xl p-5 space-y-4"
               style={{ background: 'var(--bg-surface-strong)', border: '1px solid var(--border-strong)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full" style={{ background: assigningSector.color }} />
                <h3 className="font-semibold t-primary">Mesas — {assigningSector.name}</h3>
              </div>
              <button onClick={() => setAssigningSector(null)} className="t-muted"><X size={16} /></button>
            </div>
            <p className="text-xs t-muted">Selecciona las mesas que pertenecen a este sector</p>
            <div className="grid grid-cols-5 gap-2">
              {tables.map(t => {
                const isSelected = selectedTables.has(t.id);
                const isOtherSector = t.sector_id && t.sector_id !== assigningSector.id;
                return (
                  <button
                    key={t.id}
                    disabled={!!isOtherSector}
                    onClick={() => {
                      const next = new Set(selectedTables);
                      isSelected ? next.delete(t.id) : next.add(t.id);
                      setSelectedTables(next);
                    }}
                    className="aspect-square rounded-xl text-sm font-semibold transition-all"
                    style={{
                      background: isSelected ? assigningSector.color : isOtherSector ? 'var(--bg-input)' : 'var(--bg-surface)',
                      color: isSelected ? 'white' : isOtherSector ? 'var(--text-3)' : 'var(--text-1)',
                      border: `1px solid ${isSelected ? assigningSector.color : 'var(--border)'}`,
                      opacity: isOtherSector ? 0.4 : 1,
                    }}
                  >
                    {t.number}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <button onClick={handleAssign} disabled={loading} className="btn-accent flex-1 text-sm">
                {loading ? 'Guardando...' : 'Guardar asignación'}
              </button>
              <button onClick={() => setAssigningSector(null)} className="btn-ghost px-4 text-sm">Cancelar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
