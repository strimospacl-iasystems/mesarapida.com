import MarketingLayout from './MarketingLayout';

const cookies = [
  { nombre: 'auth_token', tipo: 'Sesión', descripcion: 'Token JWT para mantener tu sesión iniciada. Se elimina al cerrar sesión o al expirar.', necesaria: true },
  { nombre: 'theme', tipo: 'Preferencia', descripcion: 'Guarda tu preferencia de tema claro u oscuro entre visitas.', necesaria: false },
  { nombre: 'onboarding_done_*', tipo: 'Preferencia', descripcion: 'Registra si ya completaste el recorrido de bienvenida para no mostrarlo nuevamente.', necesaria: false },
];

export default function CookiesPage() {
  return (
    <MarketingLayout title="Política de Cookies" subtitle="Cómo y para qué usamos cookies en MESARAPIDA.COM">
      <div className="space-y-6">
        <div className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <p className="text-sm text-gray-600 leading-relaxed">
            Usamos cookies y almacenamiento local del navegador exclusivamente para el funcionamiento del sistema. No usamos cookies de seguimiento de terceros ni publicidad.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-100 shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-gray-700">
                <th className="text-left px-5 py-3 font-semibold">Cookie</th>
                <th className="text-left px-5 py-3 font-semibold">Tipo</th>
                <th className="text-left px-5 py-3 font-semibold hidden sm:table-cell">Descripción</th>
                <th className="text-center px-5 py-3 font-semibold">Necesaria</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {cookies.map(c => (
                <tr key={c.nombre} className="bg-white">
                  <td className="px-5 py-3 font-mono text-xs text-gray-800">{c.nombre}</td>
                  <td className="px-5 py-3 text-xs text-gray-500">{c.tipo}</td>
                  <td className="px-5 py-3 text-xs text-gray-500 hidden sm:table-cell">{c.descripcion}</td>
                  <td className="px-5 py-3 text-center">{c.necesaria ? '✓' : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-2xl p-5 bg-blue-50 border border-blue-100">
          <p className="text-sm text-gray-600">Para gestionar tus preferencias de almacenamiento, puedes usar la configuración de privacidad de tu navegador o contactarnos en <a href="mailto:privacidad@mesarapida.com" className="text-green-600">privacidad@mesarapida.com</a>.</p>
        </div>
      </div>
    </MarketingLayout>
  );
}
