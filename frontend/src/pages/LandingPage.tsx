import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Zap, BarChart3, Clock, UtensilsCrossed, ChefHat, Smartphone, Mail, Facebook, Instagram, Twitter, ChevronRight } from 'lucide-react';
import GlassCard from '../components/ui/GlassCard';

export default function LandingPage() {
  const navigate = useNavigate();

  const features = [
    {
      icon: UtensilsCrossed,
      title: 'Mesas en Tiempo Real',
      description: 'Gestiona todas tus mesas en una vista unificada. Sigue el estado: libre, ocupada, lista, pidiendo cuenta.',
    },
    {
      icon: ChefHat,
      title: 'Cocina Conectada',
      description: 'Cola de pedidos organizada por urgencia. Los cocineros ven exactamente qué preparar y en qué orden.',
    },
    {
      icon: Clock,
      title: 'Caja Integrada',
      description: 'Cierre de turno automático, reportes de ventas y trazabilidad completa de transacciones.',
    },
    {
      icon: Zap,
      title: 'Análisis IA',
      description: 'Resumen inteligente de cada turno: platos populares, rendimiento, recomendaciones de mejora.',
    },
    {
      icon: BarChart3,
      title: 'Panel Gerencial',
      description: 'KPIs en tiempo real: ventas, ticket promedio, mesas activas, tiempo de servicio.',
    },
    {
      icon: Smartphone,
      title: 'Acceso Móvil',
      description: 'Instala como app. Funciona offline. Tu equipo puede trabajar desde cualquier lugar del restaurante.',
    },
  ];

  const steps = [
    {
      number: '1',
      title: 'Crea tu cuenta',
      description: 'Regístrate en 2 minutos. Configura tu nombre de usuario y contraseña.',
    },
    {
      number: '2',
      title: 'Configura tu equipo',
      description: 'Invita a meseros y cocineros. Asigna mesas a cada persona.',
    },
    {
      number: '3',
      title: '¡Comienza a vender!',
      description: 'Abre tu restaurante y empieza a recibir pedidos en tiempo real.',
    },
  ];

  const plans = [
    {
      name: 'Estándar',
      price: '$49',
      period: '/mes',
      description: 'Perfecto para restaurantes pequeños',
      features: [
        'Hasta 5 mesas',
        'Control de pedidos',
        'Reportes básicos',
        'App móvil',
        'Email de soporte',
      ],
      cta: 'Comenzar',
      highlighted: false,
    },
    {
      name: 'Profesional',
      price: '$99',
      period: '/mes',
      description: 'Para restaurantes medianos y en crecimiento',
      features: [
        'Hasta 20 mesas',
        'Análisis IA',
        'Caja integrada',
        'Promociones',
        'Reportes avanzados',
        'Priority support',
      ],
      cta: 'Comenzar',
      highlighted: true,
    },
    {
      name: 'Empresarial',
      price: 'A medida',
      period: '',
      description: 'Para grandes operaciones',
      features: [
        'Mesas ilimitadas',
        'API custom',
        'Integraciones',
        'Soporte 24/7',
        'Consultoría incluida',
      ],
      cta: 'Contactar',
      highlighted: false,
    },
  ];

  const testimonials = [
    {
      name: 'Carlos Mendez',
      role: 'Dueño, La Cocina del Barrio',
      text: 'Restaurante AI transformó cómo manejamos nuestro servicio. Redujimos tiempos de espera en 40% en el primer mes.',
      initials: 'CM',
    },
    {
      name: 'María López',
      role: 'Gerente, Casa Blanca',
      text: 'El análisis IA es increíble. Nos ayuda a entender patrones que antes no veíamos. Super recomendado.',
      initials: 'ML',
    },
    {
      name: 'Juan García',
      role: 'Chef, Sabores del Mar',
      text: 'Mi equipo adora la app. Los pedidos llegan claros a cocina y nuestro flujo de trabajo mejoró notablemente.',
      initials: 'JG',
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background glows */}
      <div className="bg-glow w-[700px] h-[700px] -top-48 -left-24 bg-emerald-500 fixed pointer-events-none" />
      <div className="bg-glow w-[500px] h-[500px] -bottom-48 -right-24 bg-cyan-500 fixed pointer-events-none" />

      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-40 glass-sidebar border-b border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg relative overflow-hidden"
                 style={{ background: 'linear-gradient(135deg, #059669, #10b981, #34d399)', boxShadow: '0 4px 12px rgba(16,185,129,0.2)' }}>
              🍽
            </div>
            <span className="font-semibold t-primary">Restaurante AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-sm t-secondary hover:t-primary transition-colors">
              Inicio
            </button>
            <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm t-secondary hover:t-primary transition-colors">
              Características
            </button>
            <button onClick={() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })} className="text-sm t-secondary hover:t-primary transition-colors">
              Precios
            </button>
            <button onClick={() => navigate('/login')} className="text-sm btn-accent px-4 py-2">
              Ingresar
            </button>
          </nav>
          <button onClick={() => navigate('/login')} className="md:hidden text-sm btn-accent px-3 py-1 text-xs">
            Ingresar
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 pt-20">
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center px-4 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 t-primary leading-tight">
              Gestiona tu restaurante.<br />
              <span className="bg-gradient-to-r from-emerald-400 via-green-500 to-emerald-600 bg-clip-text text-transparent">Inteligencia en tiempo real.</span>
            </h1>
            <p className="text-lg lg:text-xl t-secondary mb-8 max-w-2xl mx-auto">
              Control de mesas, cocina, caja y análisis IA — todo en una plataforma. Aumenta eficiencia y satisfacción de clientes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => navigate('/signup')}
                className="btn-accent px-8 py-3 rounded-xl font-medium flex items-center gap-2 w-full sm:w-auto justify-center"
              >
                Probar Gratis <ChevronRight size={18} />
              </button>
              <button
                onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                className="btn-ghost px-8 py-3 rounded-xl font-medium w-full sm:w-auto"
              >
                Ver Demo
              </button>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-4 lg:px-8 bg-[var(--bg-base)]">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4 t-primary">Todo lo que necesitas</h2>
              <p className="text-lg t-secondary max-w-2xl mx-auto">
                Funcionalidades completas para automatizar tu negocio
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <GlassCard key={feature.title} className="p-6">
                    <Icon size={24} className="text-accent mb-4" />
                    <h3 className="text-lg font-semibold t-primary mb-2">{feature.title}</h3>
                    <p className="text-sm t-secondary">{feature.description}</p>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-20 px-4 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4 t-primary">Cómo funciona</h2>
              <p className="text-lg t-secondary max-w-2xl mx-auto">
                Tres simples pasos para comenzar
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {steps.map((step, idx) => (
                <div key={idx} className="relative">
                  {/* Connector line */}
                  {idx < steps.length - 1 && (
                    <div className="hidden md:block absolute top-12 left-[calc(50%+3rem)] right-[calc(-50%-3rem)] h-[2px] bg-gradient-to-r from-accent/50 to-accent/0" />
                  )}

                  <GlassCard className="p-8 relative z-10 text-center">
                    <div className="w-12 h-12 rounded-full bg-accent/20 border-2 border-accent flex items-center justify-center text-accent font-bold text-lg mb-4 mx-auto">
                      {step.number}
                    </div>
                    <h3 className="text-xl font-semibold t-primary mb-2">{step.title}</h3>
                    <p className="text-sm t-secondary">{step.description}</p>
                  </GlassCard>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-20 px-4 lg:px-8 bg-[var(--bg-base)]">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4 t-primary">Planes transparentes</h2>
              <p className="text-lg t-secondary max-w-2xl mx-auto">
                Sin sorpresas. Cancela cuando quieras.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <GlassCard
                  key={plan.name}
                  className={`p-8 relative transition-all ${plan.highlighted ? 'ring-2 ring-accent scale-105 shadow-xl shadow-accent/10' : ''}`}
                >
                  {plan.highlighted && (
                    <div className="absolute top-0 right-0 bg-accent text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                      POPULAR
                    </div>
                  )}
                  <h3 className="text-2xl font-bold t-primary mb-2">{plan.name}</h3>
                  <p className="text-sm t-secondary mb-4">{plan.description}</p>
                  <div className="mb-6">
                    <span className="text-4xl font-bold t-primary">{plan.price}</span>
                    <span className="t-secondary text-sm">{plan.period}</span>
                  </div>
                  <button
                    onClick={() => navigate('/signup')}
                    className={`w-full py-2.5 rounded-lg font-medium mb-6 transition-all ${
                      plan.highlighted ? 'btn-accent' : 'btn-ghost'
                    }`}
                  >
                    {plan.cta}
                  </button>
                  <div className="space-y-3">
                    {plan.features.map((feature) => (
                      <div key={feature} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <div className="w-2 h-2 rounded-full bg-accent" />
                        </div>
                        <span className="text-sm t-secondary">{feature}</span>
                      </div>
                    ))}
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-20 px-4 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-bold mb-4 t-primary">Lo que dicen nuestros clientes</h2>
              <p className="text-lg t-secondary max-w-2xl mx-auto">
                Restaurantes de todo el país confían en nosotros
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((testimonial) => (
                <GlassCard key={testimonial.name} className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-accent to-emerald-700 flex items-center justify-center text-white font-bold text-sm">
                      {testimonial.initials}
                    </div>
                    <div>
                      <p className="font-semibold t-primary text-sm">{testimonial.name}</p>
                      <p className="text-xs t-muted">{testimonial.role}</p>
                    </div>
                  </div>
                  <p className="text-sm t-secondary italic">"{testimonial.text}"</p>
                </GlassCard>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 lg:px-8 bg-[var(--bg-base)]">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-6 t-primary">
              Lleva tu restaurante al siguiente nivel
            </h2>
            <p className="text-lg t-secondary mb-8">
              Únete a restaurantes que ya aumentaron su eficiencia y rentabilidad
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="btn-accent px-8 py-3 rounded-xl font-medium inline-flex items-center gap-2"
            >
              Probar Gratis <ChevronRight size={18} />
            </button>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[var(--border)] py-12 px-4 lg:px-8">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm relative overflow-hidden"
                       style={{ background: 'linear-gradient(135deg, #059669, #10b981, #34d399)' }}>
                    🍽
                  </div>
                  <span className="font-semibold t-primary text-sm">Restaurante AI</span>
                </div>
                <p className="text-xs t-muted">Inteligencia para tu negocio gastronómico</p>
              </div>
              <div>
                <h4 className="font-semibold t-primary mb-3 text-sm">Producto</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Características</a></li>
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Precios</a></li>
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Seguridad</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold t-primary mb-3 text-sm">Empresa</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Blog</a></li>
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Contacto</a></li>
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Soporte</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold t-primary mb-3 text-sm">Legal</h4>
                <ul className="space-y-2">
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Términos</a></li>
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Privacidad</a></li>
                  <li><a href="#" className="text-xs t-secondary hover:t-primary transition-colors">Cookies</a></li>
                </ul>
              </div>
            </div>

            <div className="border-t border-[var(--border)] pt-8">
              <div className="flex flex-col md:flex-row items-center justify-between">
                <p className="text-xs t-muted mb-4 md:mb-0">
                  © 2024 Restaurante AI. Todos los derechos reservados.
                </p>
                <div className="flex items-center gap-4">
                  <a href="#" className="t-muted hover:text-accent transition-colors"><Facebook size={16} /></a>
                  <a href="#" className="t-muted hover:text-accent transition-colors"><Instagram size={16} /></a>
                  <a href="#" className="t-muted hover:text-accent transition-colors"><Twitter size={16} /></a>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
