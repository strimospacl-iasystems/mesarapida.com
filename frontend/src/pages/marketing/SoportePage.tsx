import MarketingLayout from './MarketingLayout';

const faqs = [
  { q: '¿Cómo empiezo a usar MESARAPIDA?', a: 'Regístrate con el email de tu restaurante, elige un subdominio y ya tienes acceso. El proceso toma menos de 2 minutos. Luego configura tus mesas y sube el menú.' },
  { q: '¿Necesito instalar algo?', a: 'No. MESARAPIDA funciona 100% en el navegador desde cualquier dispositivo (móvil, tablet, computador). También puedes instalarlo como app en iOS y Android desde el navegador.' },
  { q: '¿Cuántos usuarios puedo crear?', a: 'Ilimitados. Crea tantos meseros, cocineros y gerentes como necesites sin costo adicional.' },
  { q: '¿Qué pasa si pierdo internet?', a: 'Recomendamos tener conexión estable. El sistema requiere internet para sincronizar pedidos en tiempo real entre dispositivos.' },
  { q: '¿Puedo importar mi menú actual?', a: 'Sí. Usa la función "Importar con IA": pega el texto de tu menú o una URL, y la inteligencia artificial extrae todos los platos automáticamente.' },
  { q: '¿Cómo cancelo?', a: 'Puedes cancelar en cualquier momento desde la sección "Mi Cuenta" en el panel. No hay contratos mínimos.' },
];

export default function SoportePage() {
  return (
    <MarketingLayout
      title="Soporte"
      subtitle="Preguntas frecuentes y recursos de ayuda"
    >
      <div className="space-y-3 mb-10">
        {faqs.map(faq => (
          <details key={faq.q} className="rounded-2xl bg-white border border-gray-100 shadow-sm group">
            <summary className="px-5 py-4 font-semibold text-gray-900 text-sm cursor-pointer list-none flex items-center justify-between">
              {faq.q}
              <span className="text-gray-400 group-open:rotate-180 transition-transform text-lg">›</span>
            </summary>
            <p className="px-5 pb-4 text-sm text-gray-500 leading-relaxed">{faq.a}</p>
          </details>
        ))}
      </div>

      <div className="rounded-2xl p-6 bg-green-50 border border-green-100 text-center">
        <p className="font-semibold text-gray-900 mb-1">¿No encontraste la respuesta?</p>
        <p className="text-sm text-gray-500 mb-4">Escríbenos y te respondemos en menos de 2 horas en horario hábil.</p>
        <a
          href="/contacto"
          className="inline-block px-6 py-3 rounded-xl text-white text-sm font-semibold"
          style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
        >
          Contactar soporte
        </a>
      </div>
    </MarketingLayout>
  );
}
