import MarketingLayout from './MarketingLayout';

const items = [
  { icon: '🔒', title: 'HTTPS en todo momento', desc: 'Toda la comunicación entre tu dispositivo y nuestros servidores está cifrada con TLS 1.3.' },
  { icon: '🗄️', title: 'Base de datos aislada por restaurante', desc: 'Cada restaurante tiene su propia base de datos SQLite aislada. Tus datos nunca se mezclan con los de otros.' },
  { icon: '🔑', title: 'Autenticación con JWT', desc: 'Los tokens de sesión están firmados y expiran automáticamente. No guardamos contraseñas en texto plano — usamos bcrypt.' },
  { icon: '👤', title: 'Control de acceso por rol', desc: 'Meseros, cocineros y gerentes solo ven lo que necesitan. Los permisos están definidos a nivel de API y de interfaz.' },
  { icon: '🏢', title: 'Servidores en Chile', desc: 'Tus datos se almacenan en servidores dentro de Chile, cumpliendo con la Ley N°19.628 de protección de datos personales.' },
  { icon: '💾', title: 'Backups automáticos', desc: 'Respaldamos tus datos diariamente. En caso de incidente, podemos restaurar hasta las últimas 24 horas.' },
];

export default function SeguridadPage() {
  return (
    <MarketingLayout
      title="Seguridad"
      subtitle="Tus datos y los de tus clientes están protegidos"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        {items.map(item => (
          <div key={item.title} className="rounded-2xl p-5 bg-white border border-gray-100 shadow-sm">
            <div className="text-2xl mb-3">{item.icon}</div>
            <h3 className="font-semibold text-gray-900 mb-1 text-sm">{item.title}</h3>
            <p className="text-xs text-gray-500 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>
    </MarketingLayout>
  );
}
