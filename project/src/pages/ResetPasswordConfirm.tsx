import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

// Schema de validação
const resetPasswordConfirmSchema = z.object({
  password: z.string()
    .min(8, 'A senha deve ter pelo menos 8 caracteres')
    .regex(/[A-Z]/, 'A senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'A senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'A senha deve conter pelo menos um número'),
  confirmPassword: z.string()
}).refine(data => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword']
});

type ResetPasswordConfirmForm = z.infer<typeof resetPasswordConfirmSchema>;

export default function ResetPasswordConfirm() {
  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordConfirmForm>({
    resolver: zodResolver(resetPasswordConfirmSchema)
  });
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const [isValidating, setIsValidating] = useState(true);
  const [token, setToken] = useState('');

  // Verificar token ao carregar a página
  useEffect(() => {
    async function validateToken() {
      const tokenParam = searchParams.get('token');
      if (!tokenParam) {
        toast.error('Token de redefinição não encontrado');
        navigate('/reset-password');
        return;
      }

      setToken(tokenParam);

      try {
        const response = await fetch(`http://localhost:5000/api/auth/reset-password?token=${tokenParam}`);
        const data = await response.json();

        if (!response.ok || !data.valid) {
          toast.error('Token inválido ou expirado');
          navigate('/reset-password');
          return;
        }

        setIsValidToken(true);
      } catch (error) {
        console.error('Erro ao validar token:', error);
        toast.error('Erro ao validar token');
        navigate('/reset-password');
      } finally {
        setIsValidating(false);
      }
    }

    validateToken();
  }, [searchParams, navigate]);

  const onSubmit = async (data: ResetPasswordConfirmForm) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          password: data.password
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao redefinir senha');
      }

      setIsSuccess(true);
      toast.success('Senha redefinida com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao redefinir senha');
      console.error('Reset password confirmation error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isValidating) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-6 sm:py-8">
        <div className="max-w-xs sm:max-w-sm md:max-w-md w-full bg-white rounded-lg shadow-lg p-6 sm:p-8 text-center">
          <div className="animate-spin mx-auto mb-4">
            <Coffee size={36} className="text-[#6b4226]" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-2">Validando token...</h2>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-6 sm:py-8">
        <div className="max-w-xs sm:max-w-sm md:max-w-md w-full bg-white rounded-lg shadow-lg p-6 sm:p-8 text-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 sm:h-12 sm:w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
    </svg>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-3 sm:mb-4">Senha redefinida!</h2>
          <p className="text-[#6b4226] mb-6 text-sm sm:text-base">
            Sua senha foi redefinida com sucesso. Use sua nova senha para fazer login.
          </p>
          <Link
            to="/login"
            className="inline-block bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-2.5 sm:py-3 rounded-lg transition-colors text-sm sm:text-base font-medium"
          >
            Ir para login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-6 sm:py-8">
      <div className="max-w-xs sm:max-w-sm md:max-w-md w-full">
        {/* Decorative coffee icon */}
        <div className="text-center mb-4 sm:mb-6">
          <div className="inline-block p-3 sm:p-4 rounded-full bg-[#3e2a1d] text-white mb-3 sm:mb-4">
            <Coffee size={28} className="sm:w-8 sm:h-8" />
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow-lg p-6 sm:p-8">
          <div className="text-center mb-6 sm:mb-8">
            <Link to="/">
              <img 
                src="/logo.png" 
                alt="CAVALCAFÉ Logo" 
                className="w-24 sm:w-32 mx-auto mb-4 sm:mb-6"
              />
            </Link>
            <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-1 sm:mb-2">Nova senha</h2>
            <p className="text-[#6b4226] text-sm sm:text-base">Defina sua nova senha de acesso</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                Nova senha
              </label>
              <input
                type="password"
                {...register('password')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent bg-gray-50 text-sm sm:text-base"
                placeholder="********"
              />
              {errors.password && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.password.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                Confirme a nova senha
              </label>
              <input
                type="password"
                {...register('confirmPassword')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent bg-gray-50 text-sm sm:text-base"
                placeholder="********"
              />
              {errors.confirmPassword && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.confirmPassword.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 sm:py-3 px-4 bg-[#6b4226] hover:bg-[#3e2a1d] text-white rounded-lg transition duration-200 flex items-center justify-center text-sm sm:text-base font-medium disabled:opacity-70"
            >
              {isLoading ? (
                <Coffee className="animate-spin mr-2" size={18} />
              ) : null}
              {isLoading ? 'Redefinindo...' : 'Redefinir senha'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}