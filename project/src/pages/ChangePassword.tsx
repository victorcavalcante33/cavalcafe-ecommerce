import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings as SettingsIcon, Bell, Key, Coffee } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

// Schema de validação

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'A senha atual é obrigatória'),
  newPassword: z.string()
    .min(8, 'A nova senha deve ter pelo menos 8 caracteres')
    .regex(/[A-Z]/, 'A nova senha deve conter pelo menos uma letra maiúscula')
    .regex(/[a-z]/, 'A nova senha deve conter pelo menos uma letra minúscula')
    .regex(/[0-9]/, 'A nova senha deve conter pelo menos um número'),
  confirmPassword: z.string()
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'], // <- aqui estava faltando
});

type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

export default function ChangePassword() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { 
    register, 
    handleSubmit, 
    formState: { errors },
    reset
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    }
  });

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }

        const response = await fetch('http://localhost:5000/api/auth/me', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        navigate('/login');
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [navigate]);

  const onSubmit = async (data: ChangePasswordFormValues) => {
    setIsSubmitting(true);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Sessão expirada. Faça login novamente.');
        navigate('/login');
        return;
      }
      
      const response = await fetch('http://localhost:5000/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: data.currentPassword,
          newPassword: data.newPassword
        })
      });
      
      if (response.ok) {
        toast.success('Senha alterada com sucesso!');
        reset();
      } else {
        const errorData = await response.json();
        toast.error(errorData.message || 'Falha ao alterar a senha. Verifique a senha atual.');
      }
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      toast.error('Erro ao comunicar com o servidor. Tente novamente mais tarde.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-[#f5f0e1] pt-24 px-4 flex items-center justify-center">Carregando...</div>;
  }

  if (!isAuthenticated) {
    return null; // O useEffect irá redirecionar, não precisamos renderizar nada
  }

  return (
    <div className="min-h-screen bg-[#f5f0e1] pt-24 px-4 pb-12">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {/* Header */}
          <div className="bg-[#3e2a1d] text-white p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold">Alterar Senha</h1>
            <p className="mt-2 opacity-80">Atualize a senha da sua conta</p>
          </div>

          {/* Content */}
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Settings Navigation */}
              <div className="bg-[#f5f0e1] rounded-lg p-4">
                <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4">Menu</h2>
                <nav className="space-y-2">
                  <Link 
                    to="/settings" 
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#d2b48c] text-[#3e2a1d]"
                  >
                    <SettingsIcon size={16} />
                    Geral
                  </Link>
                  <Link 
                    to="/settings/accessibility" 
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#d2b48c] text-[#3e2a1d]"
                  >
                    <Bell size={16} />
                    Acessibilidade
                  </Link>
                  <Link 
                    to="/change-password" 
                    className="flex items-center gap-2 p-2 rounded-lg bg-[#6b4226] text-white"
                  >
                    <Key size={16} />
                    Trocar Senha
                  </Link>
                </nav>

                <div className="mt-8 p-3 bg-[#a5a58d] bg-opacity-30 rounded-lg flex items-start gap-2">
                  <Coffee size={18} className="text-[#6b4226] flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-[#3e2a1d]">
                    Uma senha forte ajuda a proteger sua conta CAVALCAFÉ. Use uma combinação de letras, números e símbolos.
                  </p>
                </div>
              </div>

              {/* Password Form */}
              <div className="md:col-span-2">
                <h2 className="text-xl font-semibold text-[#3e2a1d] mb-6">Altere sua senha</h2>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <div>
                    <label htmlFor="currentPassword" className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Senha Atual
                    </label>
                    <input
                      id="currentPassword"
                      type="password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#6b4226]"
                      {...register('currentPassword')}
                    />
                    {errors.currentPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.currentPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Nova Senha
                    </label>
                    <input
                      id="newPassword"
                      type="password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#6b4226]"
                      {...register('newPassword')}
                    />
                    {errors.newPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.newPassword.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#3e2a1d] mb-1">
                      Confirmar Nova Senha
                    </label>
                    <input
                      id="confirmPassword"
                      type="password"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-[#6b4226]"
                      {...register('confirmPassword')}
                    />
                    {errors.confirmPassword && (
                      <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="py-2 px-6 bg-[#6b4226] hover:bg-[#3e2a1d] text-white rounded-lg transition duration-200 disabled:opacity-70"
                    >
                      {isSubmitting ? 'Alterando...' : 'Alterar Senha'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
