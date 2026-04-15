import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { MenuItem } from '../types';
import { formatCLP } from '../utils/currency';
import { Trash2, ToggleLeft, ToggleRight, Tag, X, Sparkles, Pencil } from 'lucide-react';
import { useToast } from '../hooks/useToast';
import VideoToGifUploader from '../components/VideoToGifUploader';

const CATEGORIES = ['Entradas', 'Principales', 'Postres', 'Bebidas'];

interface FormState {
  name:        string;
  description: string;
  price:       string;
  category:    string;
  available:   boolean;
  stock:       string;
  gif_url:     string;
}

const EMPTY_FORM: FormState = {
  name: '', description: '', price: '', category: 'Principales', available: true, stock: '', gif_url: '',
};

export default function MenuManagePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [items, setItems]           = useState<MenuItem[]>([]);
  const [editing, setEditing]       = useState<MenuItem | null>(null);
  const [creating, setCreating]     = useState(false);
  const [form, setForm]             = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving]         = useState(false);
  const [selected, setSelected]         = useState<Set<string>>(new Set());
  const [bulkLoading, setBulkLoading]   = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [bulkCategory, setBulkCategory] = useState(CATEGORIES[0]);
  const [showAiImport, setShowAiImport] = useState(false);
  const [aiText, setAiText]             = useState('');
  const [aiLoading, setAiLoading]       = useState(false);
  const [aiPreview, setAiPreview]       = useState<any[] | null>(null);

  useEffect(() => { loadMenu(); }, []);

  async function loadMenu() {
    const { data } = await api.get('/menu');
    setItems(data);
  }

  function openCreate() {
    setForm(EMPTY_FORM);
    setCreating(true);
    setEditing(null);
  }

  function openEdit(item: MenuItem) {
    setForm({
      name:        item.name,
      description: item.description,
      price:       String(item.price),
      category:    item.category,
      available:   item.available,
      stock:       item.stock != null ? String(item.stock) : '',
      gif_url:     item.gif_url ?? '',
    });
    setEditing(item);
    setCreating(false);
  }

  function closeForm() {
    setCreating(false);
    setEditing(null);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = {
        name:        form.name,
        description: form.description,
        price:       parseFloat(form.price),
        category:    form.category,
        available:   form.available,
        stock:       form.stock !== '' ? parseInt(form.stock) : null,
      };
      if (creating) {
        // Create item first, then switch to edit so the GIF uploader gets the real ID
        const { data: newItem } = await api.post<MenuItem>('/menu', payload);
        await loadMenu();
        setCreating(false);
        openEdit(newItem);
        toast.success('Plato creado. Ahora sube el GIF del plato.');
      } else if (editing) {
        await api.patch(`/menu/${editing.id}`, payload);
        await loadMenu();
        closeForm();
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailable(item: MenuItem) {
    await api.patch(`/menu/${item.id}`, { available: !item.available });
    loadMenu();
  }

  function toggleSelect(id: string) {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function selectAll() {
    setSelected(new Set(items.map(i => i.id)));
  }

  function clearSelection() {
    setSelected(new Set());
  }

  async function bulkToggleAvailable(available: boolean) {
    setBulkLoading(true);
    try {
      await api.patch('/menu/bulk', { ids: Array.from(selected), available });
      await loadMenu();
      toast.success(`${selected.size} item${selected.size !== 1 ? 's' : ''} ${available ? 'activados' : 'desactivados'}`);
      clearSelection();
    } catch (err: any) {
      toast.error(err.message ?? 'Error al actualizar');
    } finally {
      setBulkLoading(false);
    }
  }

  async function bulkChangeCategory() {
    setBulkLoading(true);
    try {
      await api.patch('/menu/bulk', { ids: Array.from(selected), category: bulkCategory });
      await loadMenu();
      toast.success(`${selected.size} item${selected.size !== 1 ? 's' : ''} movidos a ${bulkCategory}`);
      clearSelection();
      setShowCatModal(false);
    } catch (err: any) {
      toast.error(err.message ?? 'Error al cambiar categoría');
    } finally {
      setBulkLoading(false);
    }
  }

  async function bulkDelete() {
    if (!confirm(`¿Eliminar ${selected.size} item${selected.size !== 1 ? 's' : ''} del menú? Esta acción no se puede deshacer.`)) return;
    setBulkLoading(true);
    try {
      await api.delete('/menu/bulk', { data: { ids: Array.from(selected) } });
      await loadMenu();
      toast.success(`${selected.size} item${selected.size !== 1 ? 's' : ''} eliminados`);
      clearSelection();
    } catch (err: any) {
      toast.error(err.message ?? 'Error al eliminar');
    } finally {
      setBulkLoading(false);
    }
  }

  async function analyzeWithAI() {
    if (!aiText.trim()) return;
    setAiLoading(true);
    setAiPreview(null);
    try {
      const { data } = await api.post('/menu/import-ai', { text: aiText });
      setAiPreview(data.items);
    } catch (err: any) {
      toast.error(err.message ?? 'Error al analizar con IA');
    } finally {
      setAiLoading(false);
    }
  }

  async function confirmAiImport() {
    if (!aiPreview || aiPreview.length === 0) return;
    setAiLoading(true);
    try {
      const { data } = await api.post('/menu/bulk-create', { items: aiPreview });
      await loadMenu();
      toast.success(`${data.created} plato${data.created !== 1 ? 's' : ''} importados correctamente`);
      setShowAiImport(false);
      setAiText('');
      setAiPreview(null);
    } catch (err: any) {
      toast.error(err.message ?? 'Error al importar');
    } finally {
      setAiLoading(false);
    }
  }

  const showForm = creating || !!editing;
  const canSave  = !!form.name.trim() && !!form.price && parseFloat(form.price) > 0;

  return (
    <div className="min-h-screen pb-6" style={{ background: 'var(--bg-base)' }}>
      {/* Header */}
      <div data-onboarding-id="menu-bulk-bar" className="banner-metallic-red text-white px-5 py-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => navigate('/gerente')} className="text-red-200 text-lg">←</button>
        <h1 className="font-semibold text-lg tracking-tight flex-1">Gestionar Menú</h1>
        {items.length > 0 && (
          <button
            onClick={selected.size === items.length ? clearSelection : selectAll}
            className="bg-white/10 text-white/80 rounded-lg px-2.5 py-1 text-xs"
          >
            {selected.size === items.length ? 'Deselect.' : 'Sel. todo'}
          </button>
        )}
        <button
          data-onboarding-id="ai-import-btn"
          onClick={() => { setShowAiImport(true); setAiPreview(null); setAiText(''); }}
          className="flex items-center gap-1 bg-white/10 text-white/90 rounded-lg px-2.5 py-1 text-xs"
        >
          <Sparkles size={12} />
          IA
        </button>
        <button
          onClick={openCreate}
          className="bg-white text-red-500 rounded-lg px-3 py-1 text-sm font-medium"
        >
          + Nuevo
        </button>
      </div>

      {/* Barra de acciones bulk */}
      {selected.size > 0 && (
        <div className="sticky top-[56px] z-10 mx-0 px-4 py-3 flex items-center gap-2 flex-wrap"
             style={{ background: 'var(--bg-surface-strong)', borderBottom: '1px solid var(--border)' }}>
          <span className="text-sm font-medium t-primary mr-1">{selected.size} seleccionado{selected.size !== 1 ? 's' : ''}</span>
          <button
            onClick={() => bulkToggleAvailable(true)}
            disabled={bulkLoading}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-green-500/10 text-green-600 border border-green-500/20 disabled:opacity-50"
          >
            <ToggleRight size={13} />
            Activar
          </button>
          <button
            onClick={() => bulkToggleAvailable(false)}
            disabled={bulkLoading}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-gray-500/10 text-gray-500 border border-gray-500/20 disabled:opacity-50"
          >
            <ToggleLeft size={13} />
            Desactivar
          </button>
          <button
            onClick={() => setShowCatModal(true)}
            disabled={bulkLoading}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-blue-500/10 text-blue-500 border border-blue-500/20 disabled:opacity-50"
          >
            <Tag size={13} />
            Categoría
          </button>
          <button
            onClick={bulkDelete}
            disabled={bulkLoading}
            className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg bg-red-500/10 text-red-500 border border-red-500/20 disabled:opacity-50"
          >
            <Trash2 size={13} />
            Eliminar
          </button>
          <button onClick={clearSelection} className="ml-auto t-muted hover:t-primary">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Formulario crear / editar */}
      {showForm && (
        <div className="card-mobile mx-4 mt-4 !p-4 space-y-3">
          <h2 className="font-semibold t-secondary text-sm">
            {creating ? 'Nuevo plato' : `Editando: ${editing?.name}`}
          </h2>

          <input
            className="input-glass w-full !rounded-lg !py-2"
            placeholder="Nombre *"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          />
          <input
            className="input-glass w-full !rounded-lg !py-2"
            placeholder="Descripción"
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          />

          <div className="flex gap-2">
            <input
              className="input-glass w-1/2 !rounded-lg !py-2"
              placeholder="Precio *"
              type="number"
              min="0"
              step="0.5"
              value={form.price}
              onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
            />
            <select
              className="input-glass w-1/2 !rounded-lg !py-2"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          <input
            className="input-glass w-full !rounded-lg !py-2"
            placeholder="Stock (dejar vacío = ilimitado ∞)"
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
          />

          {/* GIF uploader — available in edit mode (create first saves, then switches to edit) */}
          {editing && (
            <div>
              <div className="flex items-center gap-1.5 mb-1.5">
                <p className="text-xs font-medium t-secondary">GIF del plato</p>
                {!form.gif_url && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                    Sin GIF
                  </span>
                )}
              </div>
              <VideoToGifUploader
                itemId={editing.id}
                currentGifUrl={form.gif_url || null}
                onSuccess={(url) => { setForm(f => ({ ...f, gif_url: url })); loadMenu(); }}
              />
            </div>
          )}
          {creating && (
            <p className="text-[11px] text-accent font-light">
              💡 Guarda el plato primero, luego podrás subir su GIF
            </p>
          )}

          <label className="flex items-center gap-2 text-sm t-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={form.available}
              onChange={e => setForm(f => ({ ...f, available: e.target.checked }))}
            />
            Disponible en el menú
          </label>

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleSave}
              disabled={saving || !canSave}
              className="flex-1 btn-metallic-red rounded-xl py-2.5 font-medium text-sm disabled:opacity-50"
            >
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
            <button
              onClick={closeForm}
              className="btn-ghost flex-1 rounded-xl py-2.5 font-medium text-sm"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Lista de platos agrupados por categoría */}
      {CATEGORIES.map(category => {
        const categoryItems = items.filter(i => i.category === category);
        if (categoryItems.length === 0) return null;
        return (
          <div key={category} className="mt-4">
            <div style={{ background: 'var(--border)', padding: '0.5rem 1rem' }}>
              <p className="text-xs font-semibold text-red-500 uppercase tracking-wider">{category}</p>
            </div>
            <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {categoryItems.map(item => (
                <div key={item.id} className={`px-4 py-3 flex items-center gap-3 ${selected.has(item.id) ? 'bg-red-500/5' : ''}`} style={{ background: selected.has(item.id) ? undefined : 'var(--bg-surface-strong)' }}>
                  <input
                    type="checkbox"
                    checked={selected.has(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    className="w-4 h-4 accent-red-500 cursor-pointer flex-shrink-0"
                  />

                  {/* GIF thumbnail */}
                  <div className="flex-shrink-0 rounded-lg overflow-hidden bg-black/20 flex items-center justify-center"
                       style={{ width: 32, height: 56 }}>
                    {item.gif_url ? (
                      <img src={item.gif_url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-[8px] text-red-400 font-bold text-center leading-tight px-0.5">SIN GIF</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`font-semibold text-sm truncate ${item.available ? 't-primary' : 't-faint line-through'}`}>
                        {item.name}
                      </p>
                      {!item.gif_url && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-red-500/10 text-red-400 border border-red-500/20 flex-shrink-0">
                          Sin GIF
                        </span>
                      )}
                      {item.stock !== null && item.stock !== undefined && item.stock <= 5 && (
                        <span className="text-xs font-semibold px-1.5 py-0.5 rounded-full bg-red-100 text-red-600 flex-shrink-0">
                          Stock: {item.stock}
                        </span>
                      )}
                    </div>
                    <p className="t-faint text-xs mt-0.5">
                      {formatCLP(item.price)}
                      {item.stock !== null && item.stock !== undefined && item.stock > 5 && (
                        <span className="ml-2 t-faint">Stock: {item.stock}</span>
                      )}
                      {(item.stock === null || item.stock === undefined) && (
                        <span className="ml-2 t-faint">∞</span>
                      )}
                    </p>
                  </div>

                  <button
                    onClick={() => toggleAvailable(item)}
                    className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${
                      item.available
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {item.available ? 'Activo' : 'Inactivo'}
                  </button>

                  <button
                    onClick={() => openEdit(item)}
                    className="text-red-500 text-sm font-medium px-1 flex-shrink-0"
                  >
                    Editar
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      {/* Modal Importar Menú con IA */}
      {showAiImport && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
             style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
             onMouseDown={e => { if (e.target === e.currentTarget) setShowAiImport(false); }}>
          <div className="glass-card w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-5 space-y-4 max-h-[85vh] overflow-y-auto"
               onMouseDown={e => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                     style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(139,92,246,0.2))' }}>
                  <Sparkles size={16} className="text-violet-400" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold t-primary">Importar menú con IA</h2>
                  <p className="text-xs t-muted">Pega el texto de tu menú y la IA lo estructurará</p>
                </div>
              </div>
              <button onClick={() => setShowAiImport(false)} className="t-muted hover:t-primary transition-colors">
                <X size={18} />
              </button>
            </div>

            {!aiPreview ? (
              <>
                <textarea
                  className="w-full px-3 py-2.5 rounded-xl text-sm bg-transparent t-primary resize-none"
                  style={{ border: '1px solid var(--border)', minHeight: 160 }}
                  placeholder="Pega aquí el texto de tu menú, una carta escaneada, o el contenido de una página web...

Ejemplo:
Ceviche Clásico - $8.500
Lomo Saltado - $12.000
Pisco Sour - $6.500"
                  value={aiText}
                  onChange={e => setAiText(e.target.value)}
                />
                <button
                  onClick={analyzeWithAI}
                  disabled={aiLoading || aiText.trim().length < 10}
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)' }}
                >
                  {aiLoading ? (
                    <><span className="animate-spin">⟳</span> Analizando con IA...</>
                  ) : (
                    <><Sparkles size={15} /> Analizar menú</>
                  )}
                </button>
              </>
            ) : (
              <>
                <div className="rounded-xl p-3 text-xs text-emerald-400 flex items-center gap-2"
                     style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <Sparkles size={13} />
                  Se detectaron {aiPreview.length} platos. Revisa y ajusta antes de importar.
                </div>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {aiPreview.map((item, idx) => (
                    <div key={idx} className="rounded-xl p-3 flex items-start gap-2"
                         style={{ border: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-medium t-primary">{item.name}</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">{item.category}</span>
                        </div>
                        {item.description && <p className="text-xs t-muted mt-0.5 font-light">{item.description}</p>}
                        <p className="text-xs text-emerald-400 font-medium mt-0.5">{formatCLP(item.price)}</p>
                      </div>
                      <button onClick={() => setAiPreview(prev => prev!.filter((_, i) => i !== idx))}
                              className="t-muted hover:text-red-400 transition-colors shrink-0">
                        <X size={14} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setAiPreview(null)}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm t-muted flex items-center justify-center gap-1.5"
                    style={{ border: '1px solid var(--border)' }}
                  >
                    <Pencil size={13} /> Editar texto
                  </button>
                  <button
                    onClick={confirmAiImport}
                    disabled={aiLoading || aiPreview.length === 0}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-white disabled:opacity-60 flex items-center justify-center gap-1.5"
                    style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}
                  >
                    {aiLoading ? '...' : `Importar ${aiPreview.length} platos`}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Modal cambiar categoría bulk */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
             style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
             onMouseDown={e => { if (e.target === e.currentTarget) setShowCatModal(false); }}>
          <div className="glass-card w-full max-w-xs p-5 space-y-4" onMouseDown={e => e.stopPropagation()}>
            <h2 className="text-sm font-semibold t-primary">Cambiar categoría</h2>
            <p className="text-xs t-muted">Mover {selected.size} item{selected.size !== 1 ? 's' : ''} a:</p>
            <select
              value={bulkCategory}
              onChange={e => setBulkCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl text-sm bg-transparent t-primary cursor-pointer"
              style={{ border: '1px solid var(--border)' }}
            >
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <div className="flex gap-3">
              <button onClick={() => setShowCatModal(false)} className="flex-1 px-4 py-2 rounded-xl text-sm t-muted" style={{ border: '1px solid var(--border)' }}>
                Cancelar
              </button>
              <button
                onClick={bulkChangeCategory}
                disabled={bulkLoading}
                className="flex-1 px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #dc2626, #ef4444)' }}
              >
                {bulkLoading ? 'Moviendo...' : 'Mover'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
