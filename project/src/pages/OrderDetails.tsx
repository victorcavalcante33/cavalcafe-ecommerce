import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, CreditCard, MapPin, ChevronRight, Truck, CheckCircle } from 'lucide-react';

type OrderStatus = 'Pendente' | 'Processando' | 'Enviado' | 'Entregue' | 'Cancelado';

type OrderItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type OrderDetails = {
  id: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: OrderItem[];
  shippingAddress: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  paymentMethod: string;
  trackingNumber?: string;
  estimatedDelivery?: string;
};

export default function OrderDetails() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  // Simulando busca dos detalhes do pedido
  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        // TODO: Substituir por chamada à API real
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Dados de exemplo - em uma aplicação real, isso viria da sua API
        const mockOrder: OrderDetails = {
          id: orderId || 'PED123456',
          date: '15/04/2025',
          status: 'Enviado',
          total: 98.70,
          items: [
            {
              id: 1,
              name: 'Café Bourbon Amarelo',
              price: 32.90,
              quantity: 2,
              image: 'https://images.unsplash.com/photo-1559525839-8b23f8c6d5ac?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Mnx8Y29mZmVlJTIwYmFnfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
            },
            {
              id: 2,
              name: 'Café Catuaí Vermelho',
              price: 29.90,
              quantity: 1,
              image: 'https://images.unsplash.com/photo-1580933073521-dc49bba96da1?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8Y29mZmVlJTIwYmFnfGVufDB8fDB8fHww&auto=format&fit=crop&w=500&q=60'
            }
          ],
          shippingAddress: {
            street: 'Rua das Flores',
            number: '123',
            complement: 'Apto 101',
            neighborhood: 'Centro',
            city: 'São Paulo',
            state: 'SP',
            zipCode: '01001-000'
          },
          paymentMethod: 'Cartão de Crédito',
          trackingNumber: 'BR123456789BR',
          estimatedDelivery: '25/04/2025'
        };
        
        setOrder(mockOrder);
      } catch (err) {
        setError('Erro ao carregar os detalhes do pedido. Tente novamente mais tarde.');
        console.error('Erro ao buscar detalhes do pedido:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case 'Entregue':
        return 'bg-green-100 text-green-800';
      case 'Enviado':
        return 'bg-blue-100 text-blue-800';
      case 'Processando':
        return 'bg-yellow-100 text-yellow-800';
      case 'Cancelado':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getNextSteps = (status: OrderStatus) => {
    const steps = [
      { id: 'order-placed', label: 'Pedido Realizado', status: 'completed' },
      { id: 'processing', label: 'Em Processamento', status: status === 'Pendente' ? 'current' : 'completed' },
      { id: 'shipped', label: 'Enviado', status: status === 'Enviado' || status === 'Entregue' ? 'completed' : 'upcoming' },
      { id: 'delivered', label: 'Entregue', status: status === 'Entregue' ? 'completed' : 'upcoming' }
    ];

    return steps;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#6b4226]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-lg shadow-md text-center max-w-md w-full">
          <div className="text-red-500 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-[#3e2a1d] mb-2">Ops! Algo deu errado</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-2 rounded-lg transition"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-lg shadow-md text-center max-w-md w-full">
          <ShoppingBag size={48} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-xl font-semibold text-[#3e2a1d] mb-2">Pedido não encontrado</h2>
          <p className="text-gray-600 mb-6">Não conseguimos encontrar os detalhes deste pedido.</p>
          <Link
            to="/dashboard"
            className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-2 rounded-lg transition inline-block"
          >
            Voltar para a loja
          </Link>
        </div>
      </div>
    );
  }

  const steps = getNextSteps(order.status);

  return (
    <div className="min-h-screen bg-[#f5f0e1] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-[#6b4226] hover:text-[#3e2a1d] transition-colors mb-4"
          >
            <ArrowLeft size={16} className="mr-2" />
            Voltar para meus pedidos
          </button>
          
          <div className="flex justify-between items-start mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[#3e2a1d] mb-1">Pedido #{order.id}</h1>
              <p className="text-gray-600">Realizado em {order.date}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
              {order.status}
            </div>
          </div>
        </div>

        {/* Progresso do pedido */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4 flex items-center">
            <Truck className="mr-2" size={20} />
            Acompanhe seu pedido
          </h2>
          
          <div className="mt-6">
            <nav aria-label="Progress">
              <ol className="overflow-hidden">
                {steps.map((step, stepIdx) => (
                  <li key={step.id} className={`${stepIdx !== steps.length - 1 ? 'pb-8' : ''} relative`}>
                    {stepIdx !== steps.length - 1 ? (
                      <div className="absolute top-4 left-4 -ml-px mt-0.5 h-full w-0.5 bg-gray-200" aria-hidden="true" />
                    ) : null}
                    <div className="relative flex items-start group">
                      <span className="h-9 flex items-center">
                        <span className={`relative z-10 flex items-center justify-center w-8 h-8 rounded-full ${step.status === 'completed' ? 'bg-green-500' : step.status === 'current' ? 'bg-[#6b4226]' : 'bg-gray-200'}`}>
                          {step.status === 'completed' ? (
                            <CheckCircle className="w-5 h-5 text-white" />
                          ) : step.status === 'current' ? (
                            <span className="h-2.5 w-2.5 rounded-full bg-white"></span>
                          ) : (
                            <span className="h-2.5 w-2.5 rounded-full bg-gray-300"></span>
                          )}
                        </span>
                      </span>
                      <span className="ml-4 min-w-0 flex flex-col">
                        <span className={`text-sm font-medium ${step.status === 'current' ? 'text-[#6b4226]' : 'text-gray-500'}`}>
                          {step.label}
                        </span>
                        {step.status === 'current' && order.estimatedDelivery && (
                          <span className="text-xs text-gray-500">Previsão de entrega: {order.estimatedDelivery}</span>
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Itens do pedido */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4">Itens do pedido</h2>
              <div className="divide-y divide-gray-200">
                {order.items.map((item) => (
                  <div key={item.id} className="py-4 flex">
                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-md border border-gray-200">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="ml-4 flex-1">
                      <div className="flex justify-between text-base font-medium text-[#3e2a1d]">
                        <h3>{item.name}</h3>
                        <p className="ml-4">R$ {item.price.toFixed(2)}</p>
                      </div>
                      <p className="mt-1 text-sm text-gray-500">Quantidade: {item.quantity}</p>
                      <p className="mt-1 text-sm font-medium text-[#6b4226]">
                        R$ {(item.price * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-200 mt-6 pt-6">
                <div className="flex justify-between text-base font-medium text-[#3e2a1d]">
                  <p>Total</p>
                  <p>R$ {order.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Informações adicionais */}
          <div>
            {/* Endereço de entrega */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4 flex items-center">
                <MapPin className="mr-2" size={20} />
                Endereço de entrega
              </h2>
              <address className="not-italic text-gray-700">
                <p>{order.shippingAddress.street}, {order.shippingAddress.number}</p>
                {order.shippingAddress.complement && <p>{order.shippingAddress.complement}</p>}
                <p>{order.shippingAddress.neighborhood}</p>
                <p>{order.shippingAddress.city} - {order.shippingAddress.state}</p>
                <p>CEP: {order.shippingAddress.zipCode}</p>
              </address>
            </div>

            {/* Método de pagamento */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold text-[#3e2a1d] mb-4 flex items-center">
                <CreditCard className="mr-2" size={20} />
                Pagamento
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Método de pagamento</p>
                  <p className="font-medium">{order.paymentMethod}</p>
                </div>
                {order.trackingNumber && (
                  <div>
                    <p className="text-sm text-gray-500">Código de rastreio</p>
                    <p className="font-medium">{order.trackingNumber}</p>
                    <a 
                      href={`https://www2.correios.com.br/sistemas/rastreamento/`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-[#6b4226] hover:text-[#3e2a1d] text-sm font-medium flex items-center mt-1"
                    >
                      Rastrear pedido <ChevronRight size={16} className="ml-1" />
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
