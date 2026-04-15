import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Plus, Minus, ShoppingBag, CheckCircle, X } from 'lucide-react';
import { formatCLP } from '../utils/currency';

interface MenuItem {
  id:          string;
  name:        string;
  description: string;
  price:       number;
  category:    string;
  available:   boolean;
  gif_url?:    string | null;
}

interface CartItem {
  menu_item_id: string;
  name:         string;
  price:        number;
  quantity:     number;
  notes:        string;
}

const CATEGORIES = ['Entradas', 'Principales', 'Postres', 'Bebidas'];

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export default function PublicMenuPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const mesaParam = searchParams.get('mesa');

  const [items, setItems]           = useState<MenuItem[]>([]);
  const [cart, setCart]             = useState<CartItem[]>([]);
  const [tableNum, setTableNum]     = useState(mesaParam ?? '');
  const [step, setStep]             = useState<'table' | 'menu' | 'confirm' | 'done'>(mesaParam ? 'menu' : 'table');
  const [loading, setLoading]       = useState(true);
  const [sending, setSending]       = useState(false);
  const [error, setError]           = useState('');
  const [noteItem, setNoteItem]     = useState<CartItem | null>(null);
  const [noteText, setNoteText]     = useState('');
  const [detailItem, setDetailItem] = useState<MenuItem | null>(null);
  const [detailQty,  setDetailQty]  = useState(1);

  useEffect(() => {
    if (!slug) return;
    fetch(`${BASE_URL}/public/api/${slug}/menu`)
      .then(r => r.json())
      .then(d => setItems(d.items ?? []))
      .catch(() => setError('No se pudo cargar el menú'))
      .finally(() => setLoading(false));
  }, [slug]);

  function addToCart(item: MenuItem) {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === item.id);
      if (existing) return prev.map(c => c.menu_item_id === item.id ? { ...c, quantity: c.quantity + 1 } : c);
      return [...prev, { menu_item_id: item.id, name: item.name, price: item.price, quantity: 1, notes: '' }];
    });
  }

  function removeFromCart(id: string) {
    setCart(prev => {
      const existing = prev.find(c => c.menu_item_id === id);
      if (!existing) return prev;
      if (existing.quantity <= 1) return prev.filter(c => c.menu_item_id !== id);
      return prev.map(c => c.menu_item_id === id ? { ...c, quantity: c.quantity - 1 } : c);
    });
  }

  function getQty(id: string) {
    return cart.find(c => c.menu_item_id === id)?.quantity ?? 0;
  }

  async function sendOrder() {
    if (!tableNum || cart.length === 0) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch(`${BASE_URL}/public/api/${slug}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          table_number: tableNum,
          items: cart.map(c => ({ menu_item_id: c.menu_item_id, quantity: c.quantity, notes: c.notes })),
          customer_name: `Cliente Mesa ${tableNum}`,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? 'Error al enviar el pedido');
        return;
      }
      setStep('done');
    } catch {
      setError('Error de conexión. Intenta de nuevo.');
    } finally {
      setSending(false);
    }
  }

  const total = cart.reduce((s, c) => s + c.price * c.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0f172a' }}>
        <div className="text-white/60 text-sm">Cargando menú...</div>
      </div>
    );
  }

  if (step === 'done') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center" style={{ background: '#0f172a' }}>
        <CheckCircle size={56} className="text-emerald-400 mb-4" />
        <h1 className="text-2xl font-bold text-white mb-2">¡Pedido enviado!</h1>
        <p className="text-white/60 text-sm mb-1">Tu pedido fue enviado al mesero</p>
        <p className="text-white/40 text-xs">Mesa {tableNum} · Pronto te atenderán</p>
      </div>
    );
  }

  if (step === 'confirm') {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: '#0f172a' }}>
        <div className="px-4 py-5 flex items-center gap-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <button onClick={() => setStep('menu')} className="text-white/60 text-lg">←</button>
          <h1 className="text-lg font-semibold text-white flex-1">Confirmar pedido</h1>
          <span className="text-white/40 text-sm">Mesa {tableNum}</span>
        </div>

        <div className="flex-1 px-4 py-4 space-y-3 overflow-y-auto">
          {cart.map(item => (
            <div key={item.menu_item_id} className="rounded-xl p-4 flex items-start gap-3"
                 style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="flex-1">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium text-white">{item.name}</span>
                  <span className="text-sm text-emerald-400 font-semibold">{formatCLP(item.price * item.quantity)}</span>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <button onClick={() => removeFromCart(item.menu_item_id)}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white/60"
                          style={{ background: 'rgba(255,255,255,0.08)' }}>
                    <Minus size={12} />
                  </button>
                  <span className="text-sm text-white font-medium">{item.quantity}</span>
                  <button onClick={() => addToCart({ id: item.menu_item_id, name: item.name, price: item.price, category: '', description: '', available: true })}
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white"
                          style={{ background: 'rgba(16,185,129,0.3)' }}>
                    <Plus size={12} />
                  </button>
                </div>
                {item.notes && <p className="text-xs text-white/40 mt-1.5 italic">📝 {item.notes}</p>}
                <button
                  onClick={() => { setNoteItem(item); setNoteText(item.notes); }}
                  className="text-xs text-white/30 hover:text-white/50 mt-1 transition-colors"
                >
                  {item.notes ? 'Editar nota' : '+ Agregar nota para cocina'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {error && <p className="px-4 py-2 text-xs text-red-400 text-center">{error}</p>}

        <div className="px-4 pb-6 pt-3 space-y-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex justify-between items-center">
            <span className="text-white/60 text-sm">Total</span>
            <span className="text-white text-2xl font-bold">{formatCLP(total)}</span>
          </div>
          <button
            onClick={sendOrder}
            disabled={sending}
            className="w-full py-4 rounded-2xl text-base font-semibold text-white transition-all disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}
          >
            {sending ? 'Enviando...' : '🛎️ Confirmar pedido'}
          </button>
        </div>

        {/* Modal nota */}
        {noteItem && (
          <div className="fixed inset-0 z-50 flex items-end" style={{ background: 'rgba(0,0,0,0.7)' }}
               onClick={() => setNoteItem(null)}>
            <div className="w-full rounded-t-2xl p-5 space-y-3" style={{ background: '#1e293b' }}
                 onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between">
                <p className="font-semibold text-white text-sm">{noteItem.name}</p>
                <button onClick={() => setNoteItem(null)} className="text-white/40 hover:text-white/60">
                  <X size={18} />
                </button>
              </div>
              <textarea
                autoFocus
                className="w-full rounded-xl px-3 py-2.5 text-sm bg-white/5 text-white placeholder-white/30 border border-white/10 resize-none"
                rows={3}
                placeholder="Ej: sin cebolla, término medio, alergia a mariscos..."
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
              />
              <button
                onClick={() => {
                  setCart(prev => prev.map(c => c.menu_item_id === noteItem.menu_item_id ? { ...c, notes: noteText } : c));
                  setNoteItem(null);
                }}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white"
                style={{ background: '#10b981' }}
              >
                Guardar nota
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // step === 'table' or 'menu'
  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0f172a' }}>
      {/* Header */}
      <div className="px-4 py-5 text-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div className="text-2xl mb-1">🍽️</div>
        <h1 className="font-bold text-white text-lg tracking-tight">MESARAPIDA</h1>
        {tableNum && <p className="text-white/40 text-xs mt-0.5">Mesa {tableNum}</p>}
      </div>

      {/* Ingreso número de mesa */}
      {step === 'table' && (
        <div className="flex-1 flex flex-col items-center justify-center px-6 space-y-6">
          <div className="text-center">
            <p className="text-white font-semibold text-lg mb-1">¿En qué mesa estás?</p>
            <p className="text-white/40 text-sm">Ingresa el número de tu mesa para ver el menú</p>
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={tableNum}
            onChange={e => setTableNum(e.target.value)}
            className="text-center text-4xl font-bold text-white bg-transparent outline-none w-32 border-b-2 border-emerald-500 pb-2"
            placeholder="0"
            min="1"
          />
          <button
            onClick={() => { if (tableNum) setStep('menu'); }}
            disabled={!tableNum}
            className="px-10 py-4 rounded-2xl text-base font-semibold text-white disabled:opacity-40"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
          >
            Ver menú →
          </button>
        </div>
      )}

      {/* Menú — grilla vertical 9:16 tipo reels */}
      {step === 'menu' && (
        <div className="flex-1 overflow-y-auto pb-32">
          {CATEGORIES.map(cat => {
            const catItems = items.filter(i => i.category === cat && i.available);
            if (catItems.length === 0) return null;
            return (
              <div key={cat}>
                <div className="px-4 py-2.5 sticky top-0 z-10"
                     style={{ background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(8px)' }}>
                  <p className="text-xs font-bold text-emerald-400 uppercase tracking-[0.15em]">{cat}</p>
                </div>
                <div className="px-3 py-2 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {catItems.map(item => {
                    const qty = getQty(item.id);
                    return (
                      <div
                        key={item.id}
                        className="relative rounded-2xl overflow-hidden cursor-pointer group"
                        style={{ aspectRatio: '9/16', background: '#1e293b' }}
                        onClick={() => { setDetailItem(item); setDetailQty(Math.max(1, qty)); }}
                      >
                        {/* GIF or placeholder */}
                        {item.gif_url ? (
                          <img
                            src={item.gif_url}
                            alt={item.name}
                            className="absolute inset-0 w-full h-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-3xl opacity-30">🍽️</span>
                          </div>
                        )}

                        {/* Gradient overlay */}
                        <div className="absolute inset-0"
                             style={{ background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.3) 45%, transparent 70%)' }} />

                        {/* In-cart badge */}
                        {qty > 0 && (
                          <div className="absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                               style={{ background: '#10b981' }}>
                            {qty}
                          </div>
                        )}

                        {/* Add button */}
                        <button
                          onClick={e => { e.stopPropagation(); addToCart(item); }}
                          className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center text-white transition-transform active:scale-90"
                          style={{ background: qty > 0 ? '#10b981' : 'rgba(255,255,255,0.2)', backdropFilter: 'blur(4px)' }}
                        >
                          <Plus size={14} />
                        </button>

                        {/* Info */}
                        <div className="absolute bottom-0 left-0 right-0 p-3">
                          <p className="text-white text-xs font-semibold leading-tight line-clamp-2">{item.name}</p>
                          <p className="text-emerald-400 text-xs font-bold mt-0.5">{formatCLP(item.price)}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail modal — fullscreen GIF + add to cart */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-end"
             style={{ background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)' }}
             onClick={() => setDetailItem(null)}>
          <div className="w-full rounded-t-3xl overflow-hidden"
               style={{ background: '#0f172a', maxHeight: '92vh' }}
               onClick={e => e.stopPropagation()}>
            {/* GIF preview */}
            <div className="relative w-full bg-black flex items-center justify-center" style={{ height: 300 }}>
              {detailItem.gif_url ? (
                <img src={detailItem.gif_url} alt={detailItem.name} className="h-full object-cover w-full" />
              ) : (
                <div className="flex items-center justify-center h-full"><span className="text-6xl opacity-20">🍽️</span></div>
              )}
              <div className="absolute inset-0" style={{ background: 'linear-gradient(to top, #0f172a 0%, transparent 50%)' }} />
              <button onClick={() => setDetailItem(null)}
                      className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-white"
                      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}>
                <X size={16} />
              </button>
            </div>

            <div className="px-5 pb-6 space-y-4 -mt-2">
              <div>
                <h2 className="text-xl font-bold text-white">{detailItem.name}</h2>
                {detailItem.description && (
                  <p className="text-sm text-white/50 mt-1 font-light leading-relaxed">{detailItem.description}</p>
                )}
                <p className="text-2xl font-bold text-emerald-400 mt-2">{formatCLP(detailItem.price)}</p>
              </div>

              {/* Qty selector */}
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setDetailQty(q => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white"
                  style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <Minus size={16} />
                </button>
                <span className="text-white text-xl font-bold w-8 text-center">{detailQty}</span>
                <button
                  onClick={() => setDetailQty(q => q + 1)}
                  className="w-9 h-9 rounded-full flex items-center justify-center text-white"
                  style={{ background: 'rgba(16,185,129,0.3)' }}>
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={() => {
                  // add detailQty times
                  for (let i = 0; i < detailQty; i++) addToCart(detailItem);
                  setDetailItem(null);
                }}
                className="w-full py-4 rounded-2xl text-base font-semibold text-white flex items-center justify-between px-5"
                style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}
              >
                <span>Agregar al pedido</span>
                <span>{formatCLP(detailItem.price * detailQty)}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra del carrito */}
      {step === 'menu' && cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 px-4 pb-6 pt-3"
             style={{ background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <button
            onClick={() => setStep('confirm')}
            className="w-full py-4 rounded-2xl text-sm font-semibold text-white flex items-center justify-between px-5"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)', boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}
          >
            <span className="flex items-center gap-2">
              <ShoppingBag size={18} />
              Ver pedido ({cart.reduce((s, c) => s + c.quantity, 0)} items)
            </span>
            <span className="font-bold">{formatCLP(total)}</span>
          </button>
        </div>
      )}
    </div>
  );
}
