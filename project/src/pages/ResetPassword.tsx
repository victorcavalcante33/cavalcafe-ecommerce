import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

// Schema de validação
const resetPasswordSchema = z.object({
  email: z.string()
    .email('Digite um email válido')
    .nonempty('Email é obrigatório')
});

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema)
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const onSubmit = async (data: ResetPasswordForm) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: data.email }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao solicitar redefinição de senha');
      }

      setIsSubmitted(true);
      toast.success('Link de recuperação enviado com sucesso!');
    } catch (error: any) {
      toast.error(error.message || 'Erro ao enviar link de recuperação');
      console.error('Reset password error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-6 sm:py-8">
        <div className="max-w-xs sm:max-w-sm md:max-w-md w-full bg-white rounded-lg shadow-lg p-6 sm:p-8 text-center">
          <img 
            src="/logo.png" 
            alt="CAVALCAFÉ Logo" 
            className="w-20 sm:w-24 mx-auto mb-4 sm:mb-6"
          />
          <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-3 sm:mb-4">Verifique seu e-mail</h2>
          <p className="text-[#6b4226] mb-6 text-sm sm:text-base">
            Enviamos um link para recuperação de senha para o seu e-mail.
            Verifique sua caixa de entrada e siga as instruções.
          </p>
          <Link 
            to="/login"
            className="inline-block bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-2.5 sm:py-3 rounded-lg transition-colors text-sm sm:text-base font-medium"
          >
            Voltar para login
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
            <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-1 sm:mb-2">Recuperar senha</h2>
            <p className="text-[#6b4226] text-sm sm:text-base">Digite seu e-mail para recuperar sua senha</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
            <div>
              <label className="block text-sm font-medium text-[#3e2a1d] mb-1">
                E-mail
              </label>
              <input
                type="email"
                {...register('email')}
                className="w-full px-3 sm:px-4 py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-[#6b4226] focus:border-transparent bg-gray-50 text-sm sm:text-base"
                placeholder="seu@email.com"
              />
              {errors.email && (
                <p className="text-red-500 text-xs sm:text-sm mt-1">{errors.email.message}</p>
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
              {isLoading ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>

            <p className="text-center text-sm sm:text-base text-gray-600 mt-2">
              Lembrou sua senha?{' '}
              <Link to="/login" className="text-[#6b4226] hover:underline font-medium">
                Faça login
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}