import { useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Clock, Mail, MapPin, Package, ShoppingCart, CreditCard as CreditCardIcon } from 'lucide-react';
import { Order } from '../services/orderService';

export default function OrderConfirmationPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { order } = (location.state as { order: Order }) || {};

  // Redirecionar se não houver dados do pedido
  useEffect(() => {
    if (!order) {
      navigate('/dashboard');
    }
  }, [order, navigate]);

  if (!order) {
    return null;
  }

  // Formatar data
  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString('pt-BR', options);
  };

  // Obter status do pedido
  const getStatusInfo = () => {
    switch (order.status) {
      case 'pending':
        return {
          text: 'Pagamento Pendente',
          description: 'Aguardando confirmação do pagamento',
          icon: <Clock className="w-6 h-6 text-yellow-500" />,
          bgColor: 'bg-yellow-50',
          textColor: 'text-yellow-700'
        };
      case 'processing':
        return {
          text: 'Em Processamento',
          description: 'Seu pedido está sendo preparado',
          icon: <Package className="w-6 h-6 text-blue-500" />,
          bgColor: 'bg-blue-50',
          textColor: 'text-blue-700'
        };
      case 'completed':
        return {
          text: 'Pedido Concluído',
          description: 'Seu pedido foi entregue',
          icon: <CheckCircle2 className="w-6 h-6 text-green-500" />,
          bgColor: 'bg-green-50',
          textColor: 'text-green-700'
        };
      case 'cancelled':
        return {
          text: 'Pedido Cancelado',
          description: 'Este pedido foi cancelado',
          icon: <ShoppingCart className="w-6 h-6 text-red-500" />,
          bgColor: 'bg-red-50',
          textColor: 'text-red-700'
        };
      default:
        return {
          text: 'Status Desconhecido',
          description: 'Entre em contato com o suporte',
          icon: null,
          bgColor: 'bg-gray-50',
          textColor: 'text-gray-700'
        };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div className="min-h-screen bg-[#f5f0e1] py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Cabeçalho */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-[#3e2a1d] mb-2">Pedido Confirmado!</h1>
          <p className="text-[#6b4226]">Obrigado por comprar na Cavalcafe</p>
          <p className="text-sm text-gray-500 mt-2">Número do pedido: {order.id}</p>
        </div>

        {/* Status do pedido */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-medium text-gray-900">Status do Pedido</h2>
              <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
            </div>
            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${statusInfo.bgColor} ${statusInfo.textColor}`}>
              {statusInfo.icon}
              <span className="ml-2">{statusInfo.text}</span>
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-blue-100">
                  <ShoppingCart className="h-5 w-5 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-900">Pedido Realizado</h3>
                <p className="text-sm text-gray-500">Seu pedido foi recebido e está sendo processado</p>
                <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-yellow-100">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-900">Pagamento {order.status === 'pending' ? 'Pendente' : 'Confirmado'}</h3>
                <p className="text-sm text-gray-500">
                  {order.status === 'pending' 
                    ? 'Aguardando confirmação do pagamento' 
                    : `Pagamento via ${order.payment.method === 'credit-card' ? 'Cartão de Crédito' : order.payment.method.toUpperCase()} ${order.payment.status === 'approved' ? 'confirmado' : order.payment.status}`}
                </p>
              </div>
            </div>

            <div className="flex items-start">
              <div className="flex-shrink-0">
                <div className="flex items-center justify-center h-10 w-10 rounded-full bg-gray-100">
                  <Package className="h-5 w-5 text-gray-600" />
                </div>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-900">Preparando seu pedido</h3>
                <p className="text-sm text-gray-500">Seu pedido está sendo preparado</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Endereço de entrega */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <MapPin className="w-5 h-5 text-[#6b4226] mr-2" />
              <h2 className="text-lg font-medium text-gray-900">Endereço de Entrega</h2>
            </div>
            <div className="text-sm text-gray-700 space-y-1">
              <p>{order.shippingAddress.street}, {order.shippingAddress.number}</p>
              {order.shippingAddress.complement && <p>Complemento: {order.shippingAddress.complement}</p>}
              <p>{order.shippingAddress.neighborhood}</p>
              <p>{order.shippingAddress.city} - {order.shippingAddress.state}</p>
              <p>CEP: {order.shippingAddress.cep}</p>
            </div>
          </div>

          {/* Método de pagamento */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center mb-4">
              <CreditCardIcon className="w-5 h-5 text-[#6b4226] mr-2" />
              <h2 className="text-lg font-medium text-gray-900">Método de Pagamento</h2>
            </div>
            <div className="text-sm text-gray-700">
              <p className="capitalize">
                {order.payment.method === 'credit-card' 
                  ? `Cartão de Crédito${order.payment.card ? ` (**** ${order.payment.card.lastFour})` : ''}${order.payment.card?.installments ? ` - ${order.payment.card.installments}x` : ''}`
                  : order.payment.method === 'pix' 
                    ? 'PIX' 
                    : 'Boleto Bancário'}
              </p>
              <p className="mt-2 text-gray-500">
                {order.status === 'pending' && 'O pagamento está sendo processado.'}
                {order.status === 'processing' && 'Pagamento confirmado e pedido em preparação.'}
                {order.status === 'completed' && 'Pagamento confirmado e pedido entregue.'}
                {order.status === 'cancelled' && 'Este pedido foi cancelado.'}
              </p>
            </div>
          </div>
        </div>

        {/* Resumo do pedido */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Resumo do Pedido</h2>
          
          <div className="divide-y divide-gray-200">
            {order.items.map((item) => (
              <div key={item.id} className="py-4 flex items-center">
                <div className="flex-shrink-0 w-20 h-20 bg-gray-100 rounded-md overflow-hidden">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <Package className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <h3 className="text-sm font-medium text-gray-900">{item.name}</h3>
                  <p className="text-sm text-gray-500">Quantidade: {item.quantity}</p>
                </div>
                <div className="text-sm font-medium text-gray-900">
                  R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-200 pt-4 mt-4">
            <div className="flex justify-between text-base font-medium text-gray-900">
              <p>Total</p>
              <p>R$ {order.total.toFixed(2).replace('.', ',')}</p>
            </div>
          </div>
        </div>

        {/* Ações */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-lg font-medium text-gray-900">Precisa de ajuda?</h3>
              <p className="text-sm text-gray-500">Entre em contato com nosso suporte</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link
                to="/dashboard"
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-[#6b4226] bg-[#f5f0e1] hover:bg-[#e8e0d1] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6b4226] w-full sm:w-auto"
              >
                Continuar Comprando
              </Link>
              <a
                href={`mailto:suporte@cavalcafe.com?subject=Pedido%20${order.id}`}
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-[#6b4226] hover:bg-[#3e2a1d] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6b4226] w-full sm:w-auto"
              >
                <Mail className="w-5 h-5 mr-2" />
                Falar com o Suporte
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
