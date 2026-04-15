import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

interface Props {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export default function MarketingLayout({ title, subtitle, children }: Props) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-base, #f8fafc)' }}>
      {/* Nav */}
      <nav className="sticky top-0 z-10 px-6 py-4 flex items-center justify-between border-b"
           style={{ background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(8px)', borderColor: '#e2e8f0' }}>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={16} />
          MESARAPIDA.COM
        </button>
        <button
          onClick={() => navigate('/login')}
          className="text-sm font-semibold px-4 py-2 rounded-xl text-white"
          style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
        >
          Ingresar
        </button>
      </nav>

      {/* Hero */}
      <div className="px-6 py-16 text-center max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-3">{title}</h1>
        {subtitle && <p className="text-gray-500 text-lg font-light">{subtitle}</p>}
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 pb-20">
        {children}
      </div>

      {/* Footer mínimo */}
      <footer className="border-t py-8 text-center text-xs text-gray-400" style={{ borderColor: '#e2e8f0' }}>
        © {new Date().getFullYear()} MESARAPIDA.COM — Todos los derechos reservados
      </footer>
    </div>
  );
}
