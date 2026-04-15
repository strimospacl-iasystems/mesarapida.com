import MarketingLayout from './MarketingLayout';

export default function PrivacidadPage() {
  return (
    <MarketingLayout title="Política de Privacidad" subtitle="Última actualización: Enero 2026">
      <div className="space-y-6 text-gray-600">
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">¿Qué datos recopilamos?</h2>
          <ul className="text-sm space-y-1 leading-relaxed list-disc pl-4">
            <li>Email y nombre del administrador al registrarse</li>
            <li>Datos operacionales del restaurante (mesas, pedidos, menú)</li>
            <li>Datos de uso del sistema para mejorar el servicio</li>
          </ul>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">¿Cómo usamos los datos?</h2>
          <ul className="text-sm space-y-1 leading-relaxed list-disc pl-4">
            <li>Para proveer el servicio de gestión de restaurante</li>
            <li>Para enviar comunicaciones del servicio (facturación, actualizaciones)</li>
            <li>Para mejorar la plataforma mediante análisis agregado y anónimo</li>
          </ul>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">¿Compartimos tus datos?</h2>
          <p className="text-sm leading-relaxed">No vendemos ni compartimos tus datos con terceros para fines de marketing. Solo los compartimos con proveedores de infraestructura (hosting, pagos) bajo acuerdos de confidencialidad.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">Tus derechos (Ley 19.628)</h2>
          <p className="text-sm leading-relaxed">Tienes derecho a acceder, rectificar y eliminar tus datos personales. Escríbenos a <a href="mailto:privacidad@mesarapida.com" className="text-green-600">privacidad@mesarapida.com</a> para ejercer estos derechos.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">Cookies</h2>
          <p className="text-sm leading-relaxed">Usamos cookies de sesión estrictamente necesarias para el funcionamiento del sistema. No usamos cookies de rastreo de terceros.</p>
        </section>
      </div>
    </MarketingLayout>
  );
}
