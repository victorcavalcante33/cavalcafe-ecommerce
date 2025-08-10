import { Link } from 'react-router-dom';
import { Coffee, ShoppingBag, Info, User, ChevronDown, Settings, Bell, Key, LogOut } from 'lucide-react';
import { CartIcon } from './components/CartIcon';
import { useAuth } from './hooks/useAuth';

function AppContent() {
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <>
      <div className="min-h-screen bg-[#f5f0e1]">
        {/* Navigation */}
        <nav className="bg-[#3e2a1d] text-white py-4 px-6 fixed w-full z-50">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <Link to="/">
              <img 
                src="/logo.png" 
                alt="CAVALCAFÉ Logo"
                className="h-12" 
              />
            </Link>
            
            <div className="flex items-center gap-6">
              {/* Products Dropdown */}
              <div 
                className="group relative"
              >
                <button className="flex items-center gap-1 hover:text-[#a5a58d] transition-colors py-2">
                  Produtos <ChevronDown size={16} />
                </button>
                <div 
                  className="invisible group-hover:visible opacity-0 group-hover:opacity-100 absolute left-0 mt-0 w-64 bg-white text-[#3e2a1d] rounded-lg shadow-lg py-2 transition-all duration-200"
                >
                  <div className="px-4 py-2 font-semibold border-b">Cafés</div>
                  <div className="p-4 space-y-2">
                    <p className="font-medium">Tipo:</p>
                    <ul className="ml-4 space-y-1">
                      <li className="hover:text-[#6b4226] cursor-pointer">Em coco</li>
                      <li className="hover:text-[#6b4226] cursor-pointer">Limpo (cru)</li>
                      <li className="hover:text-[#6b4226] cursor-pointer">Torrado</li>
                    </ul>
                    <p className="font-medium mt-3">Torra:</p>
                    <ul className="ml-4 space-y-1">
                      <li className="hover:text-[#6b4226] cursor-pointer">Clara</li>
                      <li className="hover:text-[#6b4226] cursor-pointer">Média</li>
                      <li className="hover:text-[#6b4226] cursor-pointer">Escura</li>
                    </ul>
                  </div>
                  <div className="px-4 py-2 font-semibold border-b border-t">Acessórios</div>
                  <ul className="p-2">
                    <li className="px-2 py-1 hover:bg-gray-100 rounded cursor-pointer">Filtros V60</li>
                    <li className="px-2 py-1 hover:bg-gray-100 rounded cursor-pointer">Jarras</li>
                    <li className="px-2 py-1 hover:bg-gray-100 rounded cursor-pointer">Xícaras</li>
                    <li className="px-2 py-1 hover:bg-gray-100 rounded cursor-pointer">Kits personalizados</li>
                  </ul>
                </div>
              </div>
              
              <Link to="#" className="hover:text-[#a5a58d] transition-colors">Monte Seu Café</Link>
              <Link to="#" className="hover:text-[#a5a58d] transition-colors">Curiosidades</Link>
              <Link to="#" className="hover:text-[#a5a58d] transition-colors">Sobre</Link>
              <Link to="#" className="hover:text-[#a5a58d] transition-colors">Contato</Link>
              
              {/* Auth Dropdown */}
              <div
                className="group relative"
              >
                <button className="hover:text-[#a5a58d] transition-colors py-2 flex items-center">
                  <User size={20} />
                  {isAuthenticated && (
                    <span className="ml-2 hidden sm:inline">{user?.fullName?.split(' ')[0] || 'Usuário'}</span>
                  )}
                </button>
                <div
                  className="invisible group-hover:visible opacity-0 group-hover:opacity-100 absolute right-0 mt-0 w-64 bg-white text-[#3e2a1d] rounded-lg shadow-lg py-2 transition-all duration-200 z-50"
                >
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2 border-b">
                        <p className="font-semibold">{user?.fullName || 'Usuário'}</p>
                        <p className="text-sm text-gray-600">{user?.email || ''}</p>
                      </div>
                      <Link to="/profile" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100">
                        <User size={16} />
                        Meu Perfil
                      </Link>
                      <div className="border-t border-gray-100 my-1"></div>
                      <div className="px-4 py-1 text-sm font-medium text-gray-500">Configurações</div>
                      <Link to="/settings" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 ml-4">
                        <Settings size={16} />
                        Geral
                      </Link>
                      <Link to="/settings/accessibility" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 ml-4">
                        <Bell size={16} />
                        Acessibilidade
                      </Link>
                      <Link to="/change-password" className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 ml-4">
                        <Key size={16} />
                        Trocar Senha
                      </Link>
                      <div className="border-t border-gray-100 my-1"></div>
                      <button 
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 w-full text-left text-red-600"
                      >
                        <LogOut size={16} />
                        Sair
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="block px-4 py-2 hover:bg-gray-100">Entrar</Link>
                      <Link to="/register" className="block px-4 py-2 hover:bg-gray-100">Cadastrar</Link>
                    </>
                  )}
                </div>
              </div>
              
              {/* Cart */}
              <CartIcon />
              
              {/* Configurações */}
              {isAuthenticated && (
                <Link to="/settings" className="hover:text-[#a5a58d] transition-colors py-2">
                  <Settings size={20} />
                </Link>
              )}
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <div 
          className="h-screen bg-cover bg-center relative"
          style={{
            backgroundImage: 'url("https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&q=80")',
          }}
        >
          <div className="absolute inset-0 bg-black bg-opacity-50" />
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-4">
            <img 
              src="/logo.png" 
              alt="CAVALCAFÉ Logo" 
              className="w-64 md:w-80 mb-8 drop-shadow-lg"
            />
            <p className="text-xl md:text-2xl text-center mb-12">Café Artesanal - O Verdadeiro Sabor das Terras Brasileiras</p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-8 py-3 rounded-full transition-colors flex items-center gap-2">
                <Coffee size={20} />
                Conheça Nossos Cafés
              </button>
              <button className="bg-[#a5a58d] hover:bg-[#8a8a73] text-white px-8 py-3 rounded-full transition-colors flex items-center gap-2">
                <ShoppingBag size={20} />
                Monte Seu Café
              </button>
            </div>
          </div>
        </div>

        {/* Featured Products */}
        <div className="bg-[#d2b48c] py-20 px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-[#3e2a1d] text-center mb-12">Nossos Destaques</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: "Café Torrado em Grãos",
                  image: "https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&q=80",
                  price: "R$ 49,90"
                },
                {
                  title: "Café Moído Premium",
                  image: "https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?auto=format&fit=crop&q=80",
                  price: "R$ 39,90"
                },
                {
                  title: "Kit Café Especial",
                  image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&q=80",
                  price: "R$ 149,90"
                }
              ].map((product, index) => (
                <div key={index} className="bg-white rounded-lg overflow-hidden shadow-lg">
                  <img 
                    src={product.image} 
                    alt={product.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-[#3e2a1d] mb-2">{product.title}</h3>
                    <p className="text-[#6b4226] font-bold">{product.price}</p>
                    <button className="mt-4 w-full bg-[#6b4226] hover:bg-[#3e2a1d] text-white py-2 rounded transition-colors">
                      Comprar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="py-20 px-4 bg-[#f5f0e1]">
          <div className="max-w-4xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <img 
                src="/logo.png" 
                alt="CAVALCAFÉ Logo" 
                className="w-32"
              />
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-[#3e2a1d] mb-6">Nossa História</h2>
            <p className="text-[#3e2a1d] text-lg leading-relaxed mb-8">
              A CAVALCAFÉ nasceu da paixão por café e da tradição familiar. Nossos grãos são cuidadosamente selecionados e torrados para oferecer uma experiência única em cada xícara.
            </p>
            <button className="inline-flex items-center gap-2 bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-3 rounded-full transition-colors">
              <Info size={20} />
              Saiba Mais
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="bg-[#3e2a1d] text-white py-12 px-4">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <img 
                src="/logo.png" 
                alt="CAVALCAFÉ Logo" 
                className="w-32 mb-4 brightness-0 invert"
              />
              <p className="text-sm opacity-80">O melhor café do Brasil, direto para sua casa.</p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Contato</h3>
              <p className="text-sm opacity-80">
                Email: contato@cavalcafe.com.br<br />
                Tel: (11) 1234-5678
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Siga-nos</h3>
              <div className="flex gap-4">
                <Link to="#" className="hover:text-[#a5a58d] transition-colors">Instagram</Link>
                <Link to="#" className="hover:text-[#a5a58d] transition-colors">Facebook</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
      

    </>
  );
}

function App() {
  return <AppContent />;
}

export default App;