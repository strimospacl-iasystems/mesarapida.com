import MarketingLayout from './MarketingLayout';

export default function TerminosPage() {
  return (
    <MarketingLayout title="Términos de Servicio" subtitle="Última actualización: Enero 2026">
      <div className="prose prose-sm max-w-none space-y-6 text-gray-600">
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">1. Aceptación de los términos</h2>
          <p className="text-sm leading-relaxed">Al registrarte y utilizar MESARAPIDA.COM, aceptas estos términos en su totalidad. Si no estás de acuerdo, no uses el servicio.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">2. Descripción del servicio</h2>
          <p className="text-sm leading-relaxed">MESARAPIDA.COM es una plataforma SaaS para gestión de restaurantes que incluye control de mesas, pedidos, cocina, menú digital y análisis. El servicio se presta "tal cual" y puede ser modificado o suspendido previo aviso.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">3. Suscripción y pagos</h2>
          <p className="text-sm leading-relaxed">El servicio se cobra mensualmente. El período de prueba es de 30 días sin cargo. Puedes cancelar en cualquier momento desde tu panel de cuenta. No se realizan reembolsos por períodos parciales.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">4. Uso aceptable</h2>
          <p className="text-sm leading-relaxed">No puedes usar el servicio para actividades ilegales, enviar spam, realizar ingeniería inversa del sistema ni compartir tus credenciales con terceros fuera de tu organización.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">5. Propiedad de los datos</h2>
          <p className="text-sm leading-relaxed">Los datos de tu restaurante (menú, pedidos, usuarios) te pertenecen. Puedes exportarlos en cualquier momento. Al cancelar tu cuenta, tus datos se eliminan a los 30 días.</p>
        </section>
        <section className="rounded-2xl p-6 bg-white border border-gray-100 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-2">6. Contacto</h2>
          <p className="text-sm leading-relaxed">Para consultas legales: <a href="mailto:legal@mesarapida.com" className="text-green-600">legal@mesarapida.com</a></p>
        </section>
      </div>
    </MarketingLayout>
  );
}
