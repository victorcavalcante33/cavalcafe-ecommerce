import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Settings as SettingsIcon, Bell, Key, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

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
            <h1 className="text-2xl sm:text-3xl font-bold">Configurações</h1>
            <p className="mt-2 opacity-80">Gerencie as configurações da sua conta</p>
          </div>

          {/* Settings Menu */}
          <div className="p-6 sm:p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Settings Navigation */}
              <div className="bg-[#f5f0e1] rounded-lg p-4">
                <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4">Menu</h2>
                <nav className="space-y-2">
                  <Link 
                    to="/settings" 
                    className="flex items-center gap-2 p-2 rounded-lg bg-[#6b4226] text-white"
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
                    className="flex items-center gap-2 p-2 rounded-lg hover:bg-[#d2b48c] text-[#3e2a1d]"
                  >
                    <Key size={16} />
                    Trocar Senha
                  </Link>
                </nav>

                <div className="mt-8 p-3 bg-[#a5a58d] bg-opacity-30 rounded-lg flex items-start gap-2">
                  <AlertCircle size={18} className="text-[#6b4226] flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-[#3e2a1d]">
                    Para alterar informações básicas como nome, endereço e telefone, acesse a página de perfil.
                  </p>
                </div>
              </div>

              {/* Main Settings Content */}
              <div className="md:col-span-2">
                <h2 className="text-xl font-semibold text-[#3e2a1d] mb-6">Configurações Gerais</h2>
                
                <div className="space-y-6">
                  <div className="pb-6 border-b">
                    <h3 className="font-medium text-[#3e2a1d] mb-2">Notificações por Email</h3>
                    <div className="flex items-center">
                      <input 
                        type="checkbox" 
                        id="emailMarketing" 
                        className="w-4 h-4 text-[#6b4226] rounded focus:ring-[#6b4226]" 
                      />
                      <label htmlFor="emailMarketing" className="ml-2 text-sm text-gray-700">
                        Receber promoções e novidades
                      </label>
                    </div>
                    <div className="flex items-center mt-2">
                      <input 
                        type="checkbox" 
                        id="emailOrders" 
                        className="w-4 h-4 text-[#6b4226] rounded focus:ring-[#6b4226]" 
                        defaultChecked
                      />
                      <label htmlFor="emailOrders" className="ml-2 text-sm text-gray-700">
                        Atualizações de pedidos
                      </label>
                    </div>
                  </div>

                  <div className="pb-6 border-b">
                    <h3 className="font-medium text-[#3e2a1d] mb-2">Preferências do Site</h3>
                    <div className="flex items-center">
                      <input 
                        type="checkbox" 
                        id="cookieConsent" 
                        className="w-4 h-4 text-[#6b4226] rounded focus:ring-[#6b4226]" 
                        defaultChecked
                      />
                      <label htmlFor="cookieConsent" className="ml-2 text-sm text-gray-700">
                        Aceitar cookies de análise
                      </label>
                    </div>
                    <div className="flex items-center mt-2">
                      <input 
                        type="checkbox" 
                        id="productHistory" 
                        className="w-4 h-4 text-[#6b4226] rounded focus:ring-[#6b4226]" 
                        defaultChecked
                      />
                      <label htmlFor="productHistory" className="ml-2 text-sm text-gray-700">
                        Salvar histórico de produtos visualizados
                      </label>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium text-[#3e2a1d] mb-2">Sessão e Login</h3>
                    <div className="flex items-center">
                      <input 
                        type="checkbox" 
                        id="keepLoggedIn" 
                        className="w-4 h-4 text-[#6b4226] rounded focus:ring-[#6b4226]" 
                        defaultChecked
                      />
                      <label htmlFor="keepLoggedIn" className="ml-2 text-sm text-gray-700">
                        Manter sessão ativa em dispositivos confiáveis
                      </label>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      className="py-2 px-6 bg-[#6b4226] hover:bg-[#3e2a1d] text-white rounded-lg transition duration-200"
                      onClick={() => toast.success('Configurações salvas com sucesso!')}
                    >
                      Salvar Configurações
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}