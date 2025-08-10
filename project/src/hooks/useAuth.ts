import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../services/api';

export type User = {
  id: string;
  email: string;
  name: string; // Alterado de fullName para name para corresponder ao backend
  fullName?: string; // Mantido para compatibilidade
  isVerified: boolean;
};

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Função para verificar autenticação
  const checkAuth = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      
      // Se não tem token ou usuário, apenas limpa o estado
      if (!token || !storedUser) {
        setUser(null);
        // Apenas redireciona para o login se estiver em uma rota protegida
        const publicRoutes = ['/login', '/register', '/reset-password', '/welcome'];
        if (!publicRoutes.includes(location.pathname) && location.pathname !== '/') {
          navigate('/login');
        }
        return;
      }

      // Se tem token e usuário, verifica se o token é válido
      try {
        const userData = await authService.getCurrentUser(token);
        
        // Normaliza os dados do usuário para garantir consistência
        const normalizedUser = {
          ...userData,
          // Garante que o nome esteja disponível como name (padrão do backend) ou fullName
          name: userData.name || userData.fullName || '',
          fullName: userData.fullName || userData.name || ''
        };
        
        setUser(normalizedUser);
        
        // Se estiver em uma rota pública, redireciona para o dashboard
        const publicRoutes = ['/login', '/register', '/reset-password', '/welcome'];
        if (publicRoutes.includes(location.pathname) || location.pathname === '/') {
          navigate('/dashboard');
        }
      } catch (error) {
        console.error('Erro ao verificar autenticação:', error);
        // Se o token for inválido, limpa os dados e redireciona apenas se necessário
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        
        const publicRoutes = ['/login', '/register', '/reset-password', '/welcome'];
        if (!publicRoutes.includes(location.pathname) && location.pathname !== '/') {
          navigate('/login');
        }
      }
    } catch (error) {
      console.error('Erro ao verificar autenticação:', error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setUser(null);
      if (location.pathname !== '/login') {
        navigate('/login');
      }
    } finally {
      setIsLoading(false);
    }
  }, [navigate, location.pathname]);

  // Verificar autenticação ao carregar o componente e quando a rota mudar
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (email: string, password: string) => {
    console.log('[useAuth] Iniciando processo de login...');
    console.log('[useAuth] Email:', email);
    
    try {
      console.log('[useAuth] Chamando authService.login...');
      const result = await authService.login(email, password);
      console.log('[useAuth] Resposta do authService.login:', result);
      
      if (!result || !result.user || !result.token) {
        console.error('[useAuth] Resposta inválida do servidor:', result);
        throw new Error('Resposta inválida do servidor');
      }
      
      const { user, token } = result;
      
      // Normaliza os dados do usuário
      const normalizedUser = {
        ...user,
        name: user.name || user.fullName || '',
        fullName: user.fullName || user.name || ''
      };
      
      console.log('[useAuth] Usuário normalizado:', normalizedUser);
      console.log('[useAuth] Token recebido:', token ? '***' : 'vazio');
      
      // Salva no localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(normalizedUser));
      
      // Atualiza o estado
      console.log('[useAuth] Atualizando estado do usuário...');
      setUser(normalizedUser);
      
      // Navega para o dashboard
      console.log('[useAuth] Navegando para /dashboard...');
      navigate('/dashboard', { replace: true });
      
      console.log('[useAuth] Login concluído com sucesso!');
      return { user: normalizedUser, token };
    } catch (error) {
      console.error('[useAuth] Erro durante o login:', error);
      throw error;
    }
  }, [navigate]);

  const logout = useCallback(() => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    navigate('/login');
  }, [navigate]);

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
  };
}

export default useAuth;
