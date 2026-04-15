import { useState } from 'react';
import { X, ChevronRight, ChevronDown, PlayCircle } from 'lucide-react';
import { OnboardingStep, ROLE_THEME } from './onboardingSteps';

interface Props {
  steps:        OnboardingStep[];
  role:         string;
  onClose:      () => void;
  onStartTour:  () => void;
}

const ROLE_LABEL: Record<string, string> = {
  waiter:  'Mesero',
  cook:    'Cocina',
  manager: 'Gerente',
};

export default function GuideModal({ steps, role, onClose, onStartTour }: Props) {
  const [expanded, setExpanded] = useState<number | null>(0);
  const theme = ROLE_THEME[role as keyof typeof ROLE_THEME] ?? { accent: '#10b981', icon: '📋', greeting: '¡Bienvenido!' };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
        style={{
          background: 'var(--bg-surface-strong)',
          border:     '1px solid var(--border-strong)',
          maxHeight:  '90vh',
          display:    'flex',
          flexDirection: 'column',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header con color de rol */}
        <div
          className="px-5 pt-5 pb-4 flex-shrink-0"
          style={{ borderBottom: `2px solid ${theme.accent}22` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: `${theme.accent}18` }}
              >
                {theme.icon}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest mb-0.5" style={{ color: theme.accent }}>
                  Guía de uso — {ROLE_LABEL[role] ?? role}
                </p>
                <h3 className="font-bold text-lg t-primary leading-snug">{theme.greeting}</h3>
              </div>
            </div>
            <button onClick={onClose} className="t-muted hover:t-primary transition-colors mt-1">
              <X size={18} />
            </button>
          </div>
          <p className="text-xs t-muted font-light leading-relaxed">
            {steps.length} flujos clave para tu rol. Léelos aquí o inicia el recorrido
            interactivo y te los mostramos en pantalla paso a paso.
          </p>
        </div>

        {/* Steps accordion */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
          {steps.map((step, i) => (
            <div
              key={`${step.id}-${i}`}
              className="rounded-xl overflow-hidden"
              style={{ border: `1px solid ${expanded === i ? theme.accent + '40' : 'var(--border)'}` }}
            >
              <button
                className="w-full flex items-center justify-between px-4 py-3 text-left transition-colors"
                style={{ background: expanded === i ? `${theme.accent}0a` : 'transparent' }}
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                    style={{ background: `${theme.accent}18`, color: theme.accent }}
                  >
                    {i + 1}
                  </span>
                  <span className="text-xs font-medium t-primary">{step.title}</span>
                </div>
                {expanded === i
                  ? <ChevronDown size={14} className="t-muted flex-shrink-0" />
                  : <ChevronRight size={14} className="t-muted flex-shrink-0" />
                }
              </button>
              {expanded === i && (
                <div className="px-4 pb-3">
                  <p className="text-xs t-secondary font-light leading-relaxed pl-8">
                    {step.description}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="px-5 pb-5 pt-3 flex-shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
          <button
            onClick={onStartTour}
            className="w-full flex items-center justify-center gap-2 text-sm font-semibold py-3 rounded-xl transition-all"
            style={{
              background: `linear-gradient(135deg, ${theme.accent}, ${theme.accent}cc)`,
              color: '#fff',
              boxShadow: `0 4px 20px ${theme.accent}40`,
            }}
          >
            <PlayCircle size={16} />
            Iniciar recorrido interactivo
          </button>
        </div>
      </div>
    </div>
  );
}
