import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { Coffee } from 'lucide-react';
import { loginSchema } from '../lib/validations';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth';

type LoginFormData = {
  email: string;
  password: string;
};

export default function Login() {
  const { 
    register, 
    handleSubmit, 
    formState: { errors } 
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onChange'
  });

  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();

  const onSubmit = async (data: LoginFormData) => {
    if (isLoading) return;
    
    setIsLoading(true);
    console.log('[Login] Iniciando processo de login...');
    console.log('[Login] Dados do formulário:', { email: data.email, password: '***' });
    
    try {
      console.log('[Login] === INICIANDO PROCESSO DE AUTENTICAÇÃO ===');
      console.log('[Login] Email:', data.email);
      
      // Chama a função de login do hook useAuth
      console.log('[Login] Chamando função login do useAuth...');
      await login(data.email, data.password);
      
      // Se chegou até aqui, o login foi bem-sucedido
      console.log('[Login] === LOGIN BEM-SUCEDIDO ===');
      toast.success('Login realizado com sucesso! Redirecionando...');
      
      // Força o recarregamento da página para garantir que todos os estados sejam atualizados
      console.log('[Login] Redirecionando para /dashboard...');
      window.location.href = '/dashboard';
    } catch (error: any) {
      console.error('[Login] Erro durante o processo de login:', error);
      
      // Mensagens de erro mais amigáveis
      let errorMessage = 'E-mail ou senha incorretos';
      
      if (error.message) {
        // Mapeia mensagens de erro comuns para mensagens mais amigáveis
        const errorMessages: Record<string, string> = {
          'Invalid credentials': 'E-mail ou senha incorretos',
          'User not found': 'Nenhuma conta encontrada com este e-mail',
          'Incorrect password': 'Senha incorreta',
          'Email not verified': 'Por favor, verifique seu e-mail para ativar sua conta',
          'Too many requests': 'Muitas tentativas de login. Tente novamente mais tarde.'
        };
        
        errorMessage = errorMessages[error.message] || error.message;
      }
      
      console.log('[Login] Exibindo mensagem de erro para o usuário:', errorMessage);
      toast.error(errorMessage);
    } finally {
      console.log('[Login] Finalizando processo de login...');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-8">
      <div className="max-w-md w-full">
        {/* Decorative coffee cup */}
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
            <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-1 sm:mb-2">Bem-vindo de volta!</h2>
            <p className="text-[#6b4226] text-sm sm:text-base">Entre para continuar</p>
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

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-[#3e2a1d]">
                  Senha
                </label>
                <Link 
                  to="/reset-password"
                  className="text-xs sm:text-sm text-[#6b4226] hover:underline"
                >
                  Esqueceu sua senha?
                </Link>
              </div>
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

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 sm:py-3 px-4 bg-[#6b4226] text-white rounded-lg hover:bg-[#5a371e] transition duration-200 flex items-center justify-center text-sm sm:text-base"
            >
              {isLoading ? (
                <Coffee className="animate-spin mr-2" size={18} />
              ) : null}
              {isLoading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>

          <div className="mt-5 sm:mt-6 text-center">
            <p className="text-gray-600 text-sm sm:text-base">
              Não tem uma conta?{' '}
              <Link 
                to="/register" 
                className="text-[#6b4226] hover:underline font-medium"
              >
                Cadastre-se
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}