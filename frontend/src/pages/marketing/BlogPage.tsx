import MarketingLayout from './MarketingLayout';

const posts = [
  { date: 'Enero 2026', title: '5 formas de reducir el tiempo de espera en tu restaurante', tag: 'Operaciones' },
  { date: 'Diciembre 2025', title: 'Cómo digitalizar el menú de tu restaurante en menos de 1 hora', tag: 'Guía' },
  { date: 'Noviembre 2025', title: 'El impacto del QR de auto-pedido en la satisfacción del cliente', tag: 'Tendencias' },
];

export default function BlogPage() {
  return (
    <MarketingLayout
      title="Blog"
      subtitle="Consejos, guías y tendencias para restaurantes modernos"
    >
      <div className="space-y-4">
        {posts.map(p => (
          <div key={p.title} className="rounded-2xl p-5 bg-white border border-gray-100 shadow-sm hover:border-green-200 transition-colors cursor-pointer">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs px-2 py-0.5 rounded-full font-medium text-green-700 bg-green-50">{p.tag}</span>
              <span className="text-xs text-gray-400">{p.date}</span>
            </div>
            <h3 className="font-semibold text-gray-900">{p.title}</h3>
          </div>
        ))}
        <div className="rounded-2xl p-8 bg-gray-50 border border-dashed border-gray-200 text-center">
          <p className="text-gray-400 text-sm">Más artículos próximamente</p>
        </div>
      </div>
    </MarketingLayout>
  );
}
