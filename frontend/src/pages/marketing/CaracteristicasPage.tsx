import MarketingLayout from './MarketingLayout';

const features = [
  { icon: '🍽️', title: 'Gestión de mesas en tiempo real', desc: 'Visualiza el estado de cada mesa al instante. Colores intuitivos: libre, ocupada, lista para servir o pidiendo cuenta. Sin retrasos, sin confusión.' },
  { icon: '📋', title: 'Pedidos digitales', desc: 'Los meseros agregan platos desde su móvil. Los pedidos llegan a cocina en segundos, sin papeles ni gritos entre el salón y la cocina.' },
  { icon: '👨‍🍳', title: 'Panel de cocina inteligente', desc: 'La cocina ve la cola ordenada por urgencia con indicadores de tiempo. Cada plato se marca individualmente: pendiente → preparando → listo.' },
  { icon: '📱', title: 'QR de auto-pedido para clientes', desc: 'Los clientes escanean el QR de la mesa, ven el menú con fotos y envían su pedido directamente. El mesero confirma y lo envía a cocina.' },
  { icon: '🤖', title: 'Inteligencia Artificial integrada', desc: 'Importa tu menú pegando texto o desde una URL — la IA extrae nombre, precio y categoría automáticamente. También genera resúmenes del turno.' },
  { icon: '📊', title: 'Dashboard del gerente', desc: 'KPIs en tiempo real: ventas del día, pedidos completados, tiempo promedio de atención y mesas activas. Todo en una pantalla.' },
  { icon: '🏷️', title: 'Promociones automáticas', desc: 'Configura 2x1, porcentajes de descuento o precio fijo por ítem o categoría. Se aplican automáticamente al momento del cobro.' },
  { icon: '💳', title: 'Caja y corte de turno', desc: 'Cierra el turno con un clic. Historial completo de transacciones, totales por método de pago y exportación para contabilidad.' },
  { icon: '🗺️', title: 'Sectores y turnos', desc: 'Divide el local en sectores (Terraza, Salón, Barra) y asigna meseros por turno. Cada mesero ve solo sus mesas activas.' },
];

export default function CaracteristicasPage() {
  return (
    <MarketingLayout
      title="Características"
      subtitle="Todo lo que necesitas para gestionar tu restaurante de forma profesional"
    >
      <div className="space-y-6">
        {features.map(f => (
          <div key={f.title} className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm flex gap-4">
            <div className="text-3xl flex-shrink-0">{f.icon}</div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </MarketingLayout>
  );
}
