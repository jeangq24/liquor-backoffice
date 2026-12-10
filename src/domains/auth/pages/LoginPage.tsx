import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { LoginForm } from '../components/LoginForm';
import type { LoginFormData } from '../schemas/loginSchema';

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    console.log('[LoginPage] State changed:', {
      isAuthenticated,
      isLoading,
    });

    if (isAuthenticated && !isLoading) {
      console.log('[LoginPage] Redirecting to dashboard');
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  const handleLogin = async (data: LoginFormData) => {
    console.log('[LoginPage] handleLogin called');
    try {
      await login(data.email, data.password);
      console.log('[LoginPage] login() completed, waiting for state update');
    } catch (error) {
      console.error('[LoginPage] Login error:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary to-primary-dark">
        <div className="animate-spin">
          <div className="h-12 w-12 border-4 border-white border-t-secondary rounded-full" />
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary via-primary-light to-primary-dark flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-secondary opacity-10 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-secondary opacity-5 rounded-full blur-3xl -z-10" />

      {/* Login Card */}
      <div className="w-full max-w-md">
        {/* Logo / Branding */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary bg-opacity-20 mb-6 border-2 border-secondary border-opacity-40">
            <Package className="w-8 h-8 text-secondary" />
          </div>
          <h1 className="text-4xl font-bold text-primary mb-1">LicoresYaaa</h1>
          <p className="text-primar text-sm tracking-wide">Panel de Administración</p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl shadow-2xl p-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-primary mb-1">Bienvenido</h2>
            <p className="text-gray-600 text-sm">Inicia sesión en tu cuenta para continuar</p>
          </div>

          <LoginForm onSubmit={handleLogin} isLoading={isLoading} />
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-gray-300 text-xs">
          <p>© 2026 LicoresYaaa. Todos los derechos reservados.</p>
        </div>
      </div>
    </div>
  );
}
