export interface OnboardingStep {
  id: string;           // matches data-onboarding-id attribute
  title: string;
  description: string;
  placement: 'top' | 'bottom' | 'left' | 'right';
  route: string;        // ruta donde vive este elemento
}

type Role = 'waiter' | 'cook' | 'manager';

export const ROLE_THEME: Record<Role, { accent: string; icon: string; greeting: string }> = {
  waiter:  { accent: '#3b82f6', icon: '🍽️', greeting: '¡Hola, mesero!' },
  cook:    { accent: '#f97316', icon: '👨‍🍳', greeting: '¡Hola, cocina!' },
  manager: { accent: '#10b981', icon: '📊', greeting: '¡Hola, gerente!' },
};

export const ONBOARDING_STEPS: Record<string, OnboardingStep[]> = {
  waiter: [
    {
      id: 'mesas-header',
      title: 'Panel de mesas',
      description: 'Aquí ves un resumen de tus mesas: cuántas están ocupadas, libres, listas para servir o pidiendo cuenta. Todo se actualiza en tiempo real sin refrescar.',
      placement: 'bottom',
      route: '/mesas',
    },
    {
      id: 'table-grid',
      title: 'Estado visual de mesas',
      description: 'Cada tarjeta muestra el estado de la mesa con colores: gris = libre, rojo = ocupada, verde = lista para servir, amarillo = pidiendo cuenta. Un punto naranja indica pedido de cliente QR esperando confirmación.',
      placement: 'bottom',
      route: '/mesas',
    },
    {
      id: 'table-card-first',
      title: 'Abrir el pedido',
      description: 'Toca cualquier mesa para ver y gestionar su pedido. Desde ahí agregas platos del menú, los envías a cocina y solicitas la cuenta cuando el cliente esté listo.',
      placement: 'bottom',
      route: '/mesas',
    },
    {
      id: 'table-card-first',
      title: 'Gestionar pedido de una mesa',
      description: 'Abre una mesa y toca "Agregar Platos" para navegar el menú. Cuando el cliente confirme, toca "Enviar a Cocina". Cuando los platos estén listos, los entregas y solicitas la cuenta. El ciclo completo en 3 toques.',
      placement: 'bottom',
      route: '/mesas',
    },
  ],

  cook: [
    {
      id: 'kitchen-kpis',
      title: 'Métricas de cocina',
      description: 'Mira de un vistazo cuántos pedidos tienes en cola, cuántos superan los 20 minutos de espera, cuántos completaste hoy y tu tiempo promedio de preparación. Estos números te ayudan a mantener el ritmo.',
      placement: 'bottom',
      route: '/cocina',
    },
    {
      id: 'kitchen-queue',
      title: 'Cola de pedidos por urgencia',
      description: 'Los pedidos llegan aquí en tiempo real al instante que el mesero los envía. Están ordenados del más antiguo al más reciente. El color del borde indica urgencia: verde = reciente, naranja = 10 min, rojo = urge atención.',
      placement: 'top',
      route: '/cocina',
    },
    {
      id: 'kitchen-order-card',
      title: 'Preparar un pedido',
      description: 'Toca una tarjeta para expandirla. Verás cada plato del pedido con su botón de estado. Cambia cada uno: pendiente → preparando → listo. Cuando todos estén listos, el mesero recibe una notificación automática.',
      placement: 'top',
      route: '/cocina',
    },
    {
      id: 'kitchen-kpis',
      title: 'Tiempo promedio y metas',
      description: 'Tu tiempo promedio se recalcula tras cada pedido completado. Apunta a mantenerlo bajo los 15 minutos en hora pico. El número de urgentes ("🔴") es la señal más importante: si sube, prioriza los más viejos primero.',
      placement: 'bottom',
      route: '/cocina',
    },
  ],

  manager: [
    {
      id: 'dashboard-kpis',
      title: 'KPIs del día',
      description: 'Un vistazo rápido a ventas totales, pedidos procesados, mesas activas y tiempo promedio de servicio. Todo se actualiza en tiempo real conforme el equipo trabaja.',
      placement: 'bottom',
      route: '/gerente',
    },
    {
      id: 'ai-summary-btn',
      title: 'Resumen IA del turno',
      description: 'Genera un análisis inteligente con Claude AI. Obtienes recomendaciones sobre rendimiento del equipo, platos más pedidos, tiempos de cocina y áreas de mejora. Ideal al cierre de turno.',
      placement: 'bottom',
      route: '/gerente',
    },
    {
      id: 'quick-nav',
      title: 'Accesos rápidos',
      description: 'Desde aquí accedes a: Menú (crear y editar platos), Promociones (descuentos automáticos), Asignar mesas a meseros, Caja (corte del turno) y Usuarios (crear cuentas del equipo).',
      placement: 'top',
      route: '/gerente',
    },
    {
      id: 'setup-tables-btn',
      title: 'Configurar mesas',
      description: 'Primero configura cuántas mesas tiene tu local. Toca "Configurar mesas" e ingresa el número total. El sistema crea todas las mesas numeradas automáticamente. Solo puedes hacerlo cuando no hay mesas ocupadas.',
      placement: 'bottom',
      route: '/mesas',
    },
    {
      id: 'menu-bulk-bar',
      title: 'Gestión masiva de menú',
      description: 'En esta sección gestionas todos los platos. Usa "Sel. todo" para seleccionar múltiples ítems y aplicar acciones en lote: activar/desactivar disponibilidad, mover de categoría o eliminar varios a la vez.',
      placement: 'bottom',
      route: '/gerente/menu',
    },
    {
      id: 'ai-import-btn',
      title: 'Importar menú con IA',
      description: 'Pega el texto de tu menú actual (o de la competencia) y la IA lo analiza y extrae automáticamente los platos con nombre, descripción, precio y categoría. Revisa el resultado antes de confirmar la importación.',
      placement: 'bottom',
      route: '/gerente/menu',
    },
    {
      id: 'account-status',
      title: 'Tu cuenta y suscripción',
      description: 'En "Mi Cuenta" ves el estado de tu suscripción, la fecha de vencimiento del período de prueba y las opciones para renovar o cambiar de plan. Revísala para no perder acceso al sistema.',
      placement: 'bottom',
      route: '/cuenta',
    },
    {
      id: 'sidebar-nav',
      title: 'Navegación principal',
      description: 'El menú lateral tiene acceso a todas las secciones. El ícono de ayuda (?) te muestra esta guía en cualquier momento. Puedes reiniciar el recorrido interactivo desde allí cuando quieras.',
      placement: 'right',
      route: '/gerente',
    },
  ],
};
