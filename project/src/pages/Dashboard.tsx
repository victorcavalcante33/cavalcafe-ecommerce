import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Coffee, ShoppingBag, LogOut, Menu, X, ShoppingCart, ChevronDown, Heart, Eye, Loader2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useFavorites } from '../contexts/FavoritesContext';
import { getOrders, formatDate, getStatusColor } from '../services/orderService';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'react-toastify';

type CoffeeItem = {
  id: number;
  name: string;
  price: number;
  image: string;
  description: string;
};

export default function Dashboard() {
  const [selectedTab, setSelectedTab] = useState('inicio');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  
  const { addToCart, cartItems } = useCart();
  const { addToFavorites, removeFromFavorites, isFavorite, favorites } = useFavorites();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  
  // Total de itens no carrinho
  const totalItems = cartItems.reduce((total, item) => total + item.quantity, 0);
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleToggleFavorite = (coffee: CoffeeItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (isFavorite(coffee.id)) {
      removeFromFavorites(coffee.id);
      toast.success(`${coffee.name} removido dos favoritos!`);
    } else {
      addToFavorites(coffee);
      toast.success(`${coffee.name} adicionado aos favoritos!`);
    }
  };

  const handleAddToCart = (coffee: CoffeeItem, e?: React.MouseEvent) => {
    e?.preventDefault();
    e?.stopPropagation();
    
    const cartItem = {
      id: coffee.id,
      name: coffee.name,
      price: coffee.price,
      image: coffee.image
    };
    
    addToCart(cartItem);
    toast.success(`${coffee.name} adicionado ao carrinho!`);
  };

  useEffect(() => {
    // Verificar se o usuário está logado
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
  }, [isAuthenticated, navigate]);

  // Cafés em destaque
  const featuredCoffees = [
    {
      id: 1,
      name: 'Café Bourbon Amarelo',
      price: 32.90,
      description: 'Sabor doce, aroma intenso, baixa acidez.',
      image: 'https://images.unsplash.com/photo-1559525839-8b23f8c6d5ac?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y29mZmVlJTIwYmFnfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    },
    {
      id: 2,
      name: 'Café Catuaí Vermelho',
      price: 29.90,
      description: 'Sabor equilibrado, aroma agradável, acidez média.',
      image: 'https://images.unsplash.com/photo-1580933073521-dc49bba96da1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y29mZmVlJTIwYmFnfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    },
    {
      id: 3,
      name: 'Café Arábica Premium',
      price: 39.90,
      description: 'Aromático, sabor frutado, acidez delicada.',
      image: 'https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fGNvZmZlZSUyMGJhZ3xlbnwwfHwwfHx8MA%3D%3D&auto=format&fit=crop&w=500&q=60'
    },
    {
      id: 4,
      name: 'Café Montanha Especial',
      price: 45.90,
      description: 'Cremoso, notas de chocolate, baixa acidez.',
      image: 'https://images.unsplash.com/photo-1559525839-e9494513934a?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NHx8Y29mZmVlJTIwYmFnfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
    }
  ];

  // Carregar pedidos do usuário
  useEffect(() => {
    const loadOrders = async () => {
      if (!isAuthenticated) return;
      
      try {
        setIsLoadingOrders(true);
        const orders = await getOrders();
        // Ordenar por data de criação (mais recentes primeiro)
        const sortedOrders = [...orders].sort((a, b) => 
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        setRecentOrders(sortedOrders);
      } catch (error) {
        console.error('Erro ao carregar pedidos:', error);
        toast.error('Não foi possível carregar seus pedidos. Tente novamente mais tarde.');
      } finally {
        setIsLoadingOrders(false);
      }
    };

    loadOrders();
  }, [isAuthenticated]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center">
        <div className="animate-spin">
          <Coffee size={36} className="text-[#6b4226]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#d2b48c] bg-opacity-40 flex flex-col">
      {/* Header */}
      <header className="bg-[#3e2a1d] text-white sticky top-0 z-10 shadow-md">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-2">
              <img 
                src="/cavalcafe-logo.png" 
                alt="CAVALCAFÉ" 
                className="h-10"
              />
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/dashboard" className="text-white hover:text-[#f5f0e1] transition">Início</Link>
            <Link to="/dashboard/menu" className="text-white hover:text-[#f5f0e1] transition">Nossos Cafés</Link>
            <Link to="/dashboard/about" className="text-white hover:text-[#f5f0e1] transition">Sobre Nós</Link>
            <div className="relative group">
              <button className="flex items-center text-white hover:text-[#f5f0e1] transition">
                <span>Conta</span>
                <ChevronDown size={16} className="ml-1" />
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 hidden group-hover:block">
                <Link to="/dashboard/profile" className="block px-4 py-2 text-[#3e2a1d] hover:bg-[#f5f0e1] transition">
                  Meu Perfil
                </Link>
                <Link to="/dashboard/orders" className="block px-4 py-2 text-[#3e2a1d] hover:bg-[#f5f0e1] transition">
                  Meus Pedidos
                </Link>
                <button 
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-[#3e2a1d] hover:bg-[#f5f0e1] transition"
                >
                  Sair
                </button>
              </div>
            </div>
            <Link to="/cart" className="relative text-white hover:text-[#f5f0e1] transition">
              <ShoppingCart size={20} />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-[#6b4226] text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>
          </nav>
          
          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-white"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        
        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-[#3e2a1d] border-t border-[#6b4226] p-4">
            <div className="flex flex-col space-y-3">
              <Link to="/dashboard" className="text-white hover:text-[#f5f0e1] transition">Início</Link>
              <Link to="/dashboard/menu" className="text-white hover:text-[#f5f0e1] transition">Nossos Cafés</Link>
              <Link to="/dashboard/about" className="text-white hover:text-[#f5f0e1] transition">Sobre Nós</Link>
              <Link to="/dashboard/profile" className="text-white hover:text-[#f5f0e1] transition">Meu Perfil</Link>
              <Link to="/dashboard/orders" className="text-white hover:text-[#f5f0e1] transition">Meus Pedidos</Link>
              <Link to="/dashboard/cart" className="text-white hover:text-[#f5f0e1] transition flex items-center">
                Carrinho <ShoppingCart size={16} className="ml-1" />
                <span className="ml-1 bg-[#6b4226] text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                  0
                </span>
              </Link>
              <button 
                onClick={handleLogout}
                className="text-white hover:text-[#f5f0e1] transition flex items-center"
              >
                Sair <LogOut size={16} className="ml-1" />
              </button>
            </div>
          </div>
        )}
      </header>
      
      {/* Main Content */}
      <main className="flex-grow container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <section className="mb-12">
          <div className="bg-white bg-opacity-90 rounded-lg shadow-md p-6 border-l-4 border-[#6b4226]">
            <h1 className="text-2xl font-bold text-[#3e2a1d]">
              Olá, {user.fullName?.split(' ')[0] || 'Cliente'}!
            </h1>
            <p className="text-[#6b4226] mt-2">
              Bem-vindo de volta à CAVALCAFÉ. Que tal experimentar nossos novos cafés especiais?
            </p>
          </div>
        </section>
        
        {/* Content Tabs */}
        <div className="mb-6 border-b border-[#a5a58d]">
          <div className="flex space-x-1 overflow-x-auto">
            <button 
              onClick={() => setSelectedTab('inicio')}
              className={`px-4 py-2 font-medium rounded-t-lg ${
                selectedTab === 'inicio' 
                  ? 'bg-[#f5f0e1] text-[#3e2a1d] border-t-2 border-x-2 border-b-0 border-[#a5a58d]' 
                  : 'text-[#6b4226] hover:bg-[#f5f0e1] hover:bg-opacity-50'
              }`}
            >
              Início
            </button>
            <button 
              onClick={() => setSelectedTab('pedidos')}
              className={`px-4 py-2 font-medium rounded-t-lg ${
                selectedTab === 'pedidos' 
                  ? 'bg-[#f5f0e1] text-[#3e2a1d] border-t-2 border-x-2 border-b-0 border-[#a5a58d]' 
                  : 'text-[#6b4226] hover:bg-[#f5f0e1] hover:bg-opacity-50'
              }`}
            >
              Meus Pedidos
            </button>
            <button 
              onClick={() => setSelectedTab('favoritos')}
              className={`px-4 py-2 font-medium rounded-t-lg ${
                selectedTab === 'favoritos' 
                  ? 'bg-[#f5f0e1] text-[#3e2a1d] border-t-2 border-x-2 border-b-0 border-[#a5a58d]' 
                  : 'text-[#6b4226] hover:bg-[#f5f0e1] hover:bg-opacity-50'
              }`}
            >
              Cafés Favoritos
            </button>
          </div>
        </div>
        
        {/* Selected Tab Content */}
        <div className="bg-[#f5f0e1] rounded-lg shadow-md p-6">
          {selectedTab === 'inicio' && (
            <div>
              <h2 className="text-xl font-semibold text-[#3e2a1d] mb-4 flex items-center">
                <Coffee className="mr-2" size={20} />
                Cafés em Destaque
              </h2>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {featuredCoffees.map(coffee => (
                  <div key={coffee.id} className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:transform hover:scale-105">
                    <div className="h-40 sm:h-48 overflow-hidden">
                      <img 
                        src={coffee.image} 
                        alt={coffee.name}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                      />
                    </div>
                    <div className="p-3 sm:p-4">
                      <div className="flex justify-between items-start">
                        <h3 className="font-medium text-[#3e2a1d] text-sm sm:text-base">{coffee.name}</h3>
                        <button 
                          onClick={(e) => handleToggleFavorite(coffee, e)}
                          className={`transition ${isFavorite(coffee.id) ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                        >
                          <Heart size={16} fill={isFavorite(coffee.id) ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">{coffee.description}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[#6b4226] font-bold text-sm sm:text-base">
                          R$ {coffee.price.toFixed(2)}
                        </span>
                        <button 
                          onClick={() => handleAddToCart(coffee)}
                          className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm transition flex items-center"
                        >
                          <ShoppingCart size={14} className="mr-1 hidden sm:inline" />
                          Adicionar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-center mt-8">
                <Link 
                  to="/dashboard/menu"
                  className="bg-[#a5a58d] hover:bg-[#6b4226] text-white px-6 py-2 rounded-lg transition flex items-center"
                >
                  Ver todos os cafés
                  <ShoppingBag size={16} className="ml-2" />
                </Link>
              </div>
            </div>
          )}
          
          {selectedTab === 'pedidos' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-[#3e2a1d] flex items-center">
                  <ShoppingBag className="mr-2" size={20} />
                  Meus Pedidos Recentes
                </h2>
                {isLoadingOrders && (
                  <Loader2 className="h-5 w-5 text-[#6b4226] animate-spin" />
                )}
              </div>
              
              {isLoadingOrders ? (
                <div className="text-center py-8">
                  <Loader2 className="h-8 w-8 text-[#6b4226] animate-spin mx-auto mb-2" />
                  <p className="text-gray-600">Carregando seus pedidos...</p>
                </div>
              ) : recentOrders.length > 0 ? (
                <div className="overflow-x-auto -mx-4 sm:mx-0 sm:rounded-lg">
                  <table className="min-w-full bg-white sm:rounded-lg overflow-hidden">
                    <thead className="bg-[#3e2a1d] text-white">
                      <tr>
                        <th className="py-2 px-3 sm:py-3 sm:px-4 text-left text-xs sm:text-sm font-medium">Pedido</th>
                        <th className="py-2 px-3 sm:py-3 sm:px-4 text-left text-xs sm:text-sm font-medium">Data</th>
                        <th className="py-2 px-3 sm:py-3 sm:px-4 text-left text-xs sm:text-sm font-medium">Status</th>
                        <th className="hidden sm:table-cell py-2 px-3 sm:py-3 sm:px-4 text-left text-xs sm:text-sm font-medium">Itens</th>
                        <th className="py-2 px-3 sm:py-3 sm:px-4 text-left text-xs sm:text-sm font-medium">Total</th>
                        <th className="py-2 px-3 sm:py-3 sm:px-4 text-left text-xs sm:text-sm font-medium">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {recentOrders.map(order => (
                        <tr key={order.id} className="hover:bg-gray-50">
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-medium">{order.orderNumber}</td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm">{formatDate(order.createdAt)}</td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm">
                            <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(order.status)}`}>
                              {order.status}
                            </span>
                          </td>
                          <td className="hidden sm:table-cell py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm">
                            {Array.isArray(order.items) ? order.items.reduce((total: number, item: any) => total + (item.quantity || 0), 0) : 0}
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm font-medium">
                            R$ {order.total.toFixed(2).replace('.', ',')}
                          </td>
                          <td className="py-2 px-3 sm:py-3 sm:px-4 text-xs sm:text-sm">
                            <Link 
                              to={`/orders/${order.id}`}
                              className="text-[#6b4226] hover:text-[#3e2a1d] p-1 rounded-full hover:bg-gray-100 transition-colors inline-block"
                              title="Ver detalhes do pedido"
                              onClick={(e) => {
                                e.preventDefault();
                                navigate(`/orders/${order.id}`, { state: { order } });
                              }}
                            >
                              <Eye size={18} />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 bg-white rounded-lg">
                  <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-[#3e2a1d]">Você ainda não fez nenhum pedido</h3>
                  <p className="text-gray-500 mt-2">Explore nosso catálogo e faça seu primeiro pedido!</p>
                  <Link 
                    to="/dashboard/menu"
                    className="mt-4 inline-block bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-2 rounded-lg transition"
                  >
                    Ver catálogo
                  </Link>
                </div>
              )}
            </div>
          )}
          
          {selectedTab === 'favoritos' && (
            <div>
              <h2 className="text-xl font-semibold text-[#3e2a1d] mb-4 flex items-center">
                <Heart className="mr-2" size={20} fill="currentColor" />
                Meus Cafés Favoritos
              </h2>
              
              {favorites.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                  {favorites.map(coffee => (
                    <div key={coffee.id} className="bg-white rounded-lg shadow-md overflow-hidden transition-transform duration-300 hover:transform hover:scale-105">
                      <div className="h-40 sm:h-48 overflow-hidden">
                        <img 
                          src={coffee.image} 
                          alt={coffee.name}
                          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                        />
                      </div>
                      <div className="p-3 sm:p-4">
                        <div className="flex justify-between items-start">
                          <h3 className="font-medium text-[#3e2a1d] text-sm sm:text-base">{coffee.name}</h3>
                          <button 
                            onClick={(e) => handleToggleFavorite(coffee, e)}
                            className="text-red-500 transition"
                          >
                            <Heart size={16} fill="currentColor" />
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1 line-clamp-2">{coffee.description}</p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-[#6b4226] font-bold text-sm sm:text-base">
                            R$ {coffee.price.toFixed(2)}
                          </span>
                          <button 
                            onClick={() => handleAddToCart(coffee)}
                            className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-2 py-1 sm:px-3 sm:py-1 rounded-full text-xs sm:text-sm transition flex items-center"
                          >
                            <ShoppingCart size={14} className="mr-1 hidden sm:inline" />
                            Adicionar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 bg-white rounded-lg">
                  <Heart size={48} className="mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-[#3e2a1d]">Você ainda não adicionou favoritos</h3>
                  <p className="text-gray-500 mt-2">Marque seus cafés favoritos para encontrá-los facilmente depois!</p>
                  <button 
                    onClick={() => setSelectedTab('inicio')}
                    className="mt-4 inline-block bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-2 rounded-lg transition"
                  >
                    Explorar cafés
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      
      {/* Footer */}
      <footer className="bg-[#3e2a1d] text-white py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-between">
            <div className="w-full md:w-1/4 mb-6 md:mb-0">
              <img 
                src="/cavalcafe-logo.png" 
                alt="CAVALCAFÉ" 
                className="h-10 mb-4"
              />
              <p className="text-sm text-gray-300 mb-4">
                Selecionamos os melhores grãos de café do Brasil para levar até você uma experiência de sabor inigualável.
              </p>
            </div>
            
            <div className="w-full md:w-1/4 mb-6 md:mb-0">
              <h4 className="text-lg font-medium mb-4">Links Rápidos</h4>
              <ul className="space-y-2">
                <li><Link to="/dashboard" className="text-gray-300 hover:text-white transition">Início</Link></li>
                <li><Link to="/dashboard/menu" className="text-gray-300 hover:text-white transition">Nossos Cafés</Link></li>
                <li><Link to="/dashboard/about" className="text-gray-300 hover:text-white transition">Sobre Nós</Link></li>
                <li><Link to="/dashboard/contact" className="text-gray-300 hover:text-white transition">Contato</Link></li>
              </ul>
            </div>
            
            <div className="w-full md:w-1/4 mb-6 md:mb-0">
              <h4 className="text-lg font-medium mb-4">Minha Conta</h4>
              <ul className="space-y-2">
                <li><Link to="/dashboard/profile" className="text-gray-300 hover:text-white transition">Meu Perfil</Link></li>
                <li><Link to="/dashboard/orders" className="text-gray-300 hover:text-white transition">Meus Pedidos</Link></li>
                <li><Link to="/dashboard/cart" className="text-gray-300 hover:text-white transition">Carrinho</Link></li>
                <li><button onClick={handleLogout} className="text-gray-300 hover:text-white transition">Sair</button></li>
              </ul>
            </div>
            
            <div className="w-full md:w-1/4">
              <h4 className="text-lg font-medium mb-4">Entre em Contato</h4>
              <address className="text-gray-300 not-italic">
                <p className="mb-2">Rua dos Cafezais, 123</p>
                <p className="mb-2">São Paulo, SP - Brasil</p>
                <p className="mb-2">contato@cavalcafe.com</p>
                <p>(11) 99999-9999</p>
              </address>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-8 pt-6 text-center text-sm text-gray-400">
            <p>CAVALCAFÉ {new Date().getFullYear()} - O melhor café artesanal do Brasil</p>
          </div>
        </div>
      </footer>
    </div>
  );
}