import MarketingLayout from './MarketingLayout';

export default function ContactoPage() {
  return (
    <MarketingLayout
      title="Contacto"
      subtitle="Estamos aquí para ayudarte"
    >
      <div className="max-w-lg mx-auto space-y-6">
        <div className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-xl">💬</div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">WhatsApp</p>
              <a href="https://wa.me/56912345678" className="text-green-600 text-sm hover:underline">+56 9 1234 5678</a>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-xl">📧</div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">Email</p>
              <a href="mailto:hola@mesarapida.com" className="text-blue-600 text-sm hover:underline">hola@mesarapida.com</a>
            </div>
          </div>
        </div>

        <div className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h3 className="font-semibold text-gray-900 mb-4">Envíanos un mensaje</h3>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Tu nombre"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-green-400"
            />
            <input
              type="email"
              placeholder="Tu email"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-green-400"
            />
            <textarea
              rows={4}
              placeholder="¿En qué podemos ayudarte?"
              className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm outline-none focus:border-green-400 resize-none"
            />
            <button
              className="w-full py-3 rounded-xl text-white font-semibold text-sm"
              style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
            >
              Enviar mensaje
            </button>
          </div>
        </div>
      </div>
    </MarketingLayout>
  );
}
