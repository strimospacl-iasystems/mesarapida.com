import { useNavigate } from 'react-router-dom';
import MarketingLayout from './MarketingLayout';

const plan = {
  name: 'Plan Profesional',
  price: '$49.990',
  period: '/ mes',
  desc: 'Todo incluido. Sin costos por mesa ni por usuario.',
  features: [
    'Mesas ilimitadas',
    'Usuarios ilimitados (meseros, cocineros, gerentes)',
    'Panel de cocina en tiempo real',
    'QR de auto-pedido para clientes',
    'Importación de menú con IA',
    'Sectores y gestión de turnos',
    'Promociones automáticas',
    'Historial de caja y reportes',
    'Soporte por WhatsApp',
    'Actualizaciones incluidas',
  ],
};

export default function PreciosPage() {
  const navigate = useNavigate();

  return (
    <MarketingLayout
      title="Precios"
      subtitle="Un solo plan, todo incluido. Sin letra pequeña."
    >
      <div className="max-w-md mx-auto">
        <div className="rounded-3xl p-8 bg-white border-2 border-green-500 shadow-xl text-center">
          <div className="inline-block px-3 py-1 rounded-full text-xs font-semibold text-white mb-4"
               style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}>
            MÁS POPULAR
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">{plan.name}</h2>
          <p className="text-gray-500 text-sm mb-6">{plan.desc}</p>
          <div className="flex items-end justify-center gap-1 mb-8">
            <span className="text-4xl font-extrabold text-gray-900">{plan.price}</span>
            <span className="text-gray-400 mb-1">{plan.period}</span>
          </div>
          <ul className="text-left space-y-3 mb-8">
            {plan.features.map(f => (
              <li key={f} className="flex items-center gap-3 text-sm text-gray-700">
                <span className="text-green-500 font-bold">✓</span>
                {f}
              </li>
            ))}
          </ul>
          <button
            onClick={() => navigate('/signup')}
            className="w-full py-4 rounded-2xl text-white font-semibold text-base"
            style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
          >
            Empezar prueba gratis →
          </button>
          <p className="text-xs text-gray-400 mt-3">30 días gratis. No se requiere tarjeta.</p>
        </div>
      </div>
    </MarketingLayout>
  );
}
