import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button, Input } from '@/components/atoms';
import { useToast } from '@/hooks/useToast';
import type { LoginFormData } from '../schemas/loginSchema';
import { loginSchema } from '../schemas/loginSchema';

interface LoginFormProps {
  onSubmit: (data: LoginFormData) => Promise<void>;
  isLoading?: boolean;
}

export function LoginForm({ onSubmit, isLoading = false }: LoginFormProps) {
  const toast = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
  });

  const onFormSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true);
    console.log('[LoginForm] Submitting login form:', data.email);

    try {
      await onSubmit(data);
      console.log('[LoginForm] Login successful');
      toast.success({
        title: 'Sesión iniciada',
        message: 'Bienvenido al panel de administración',
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocurrió un error';
      console.error('[LoginForm] Login error:', errorMessage);
      toast.error({
        title: 'Error en el inicio de sesión',
        message: errorMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDisabled = isLoading || isSubmitting;

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <div>
        <Input
          {...register('email')}
          id="email"
          type="email"
          label="Correo Electrónico"
          placeholder="admin@licores.local"
          error={errors.email?.message}
          disabled={isDisabled}
          autoComplete="email"
        />
      </div>

      <div>
        <Input
          {...register('password')}
          id="password"
          type="password"
          label="Contraseña"
          placeholder="••••••••"
          error={errors.password?.message}
          disabled={isDisabled}
          autoComplete="current-password"
        />
      </div>

      <Button
        type="submit"
        disabled={isDisabled}
        fullWidth
        size="md"
      >
        {isSubmitting ? 'Iniciando sesión...' : isLoading ? 'Cargando...' : 'Iniciar Sesión'}
      </Button>

      {/* Demo credentials */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <p className="text-xs font-semibold text-primary mb-3 uppercase tracking-wide">Credenciales de Prueba</p>
        <div className="space-y-3">
          <div className="flex justify-between items-start text-xs">
            <div>
              <p className="text-primary font-semibold">Administrador</p>
              <p className="text-gray-600 text-xs">admin@licores.local</p>
            </div>
            <code className="bg-white text-primary px-2 py-1 rounded text-xs font-mono font-semibold border border-gray-200">admin123</code>
          </div>
          <div className="border-t border-gray-200 pt-3 flex justify-between items-start text-xs">
            <div>
              <p className="text-primary font-semibold">Gerente</p>
              <p className="text-gray-600 text-xs">manager@licores.local</p>
            </div>
            <code className="bg-white text-primary px-2 py-1 rounded text-xs font-mono font-semibold border border-gray-200">manager123</code>
          </div>
          <div className="border-t border-gray-200 pt-3 flex justify-between items-start text-xs">
            <div>
              <p className="text-primary font-semibold">Operador</p>
              <p className="text-gray-600 text-xs">operator@licores.local</p>
            </div>
            <code className="bg-white text-primary px-2 py-1 rounded text-xs font-mono font-semibold border border-gray-200">operator123</code>
          </div>
        </div>
      </div>
    </form>
  );
}
