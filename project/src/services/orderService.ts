import { orderService } from '../api/api';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Customer {
  name: string;
  email: string;
  cpf: string;
  phone: string;
}

export interface Payment {
  method: 'credit-card' | 'pix' | 'boleto';
  status: 'pending' | 'approved' | 'cancelled' | 'refunded';
  card?: {
    lastFour: string;
    installments: number;
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: Customer;
  items: OrderItem[];
  shippingAddress: {
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  payment: Payment;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  total: number;
  createdAt: string;
  updatedAt: string;
}

export const getOrders = async (): Promise<Order[]> => {
  try {
    const orders = await orderService.listOrders();
    return orders.map((order: any) => ({
      id: order._id,
      orderNumber: order.orderNumber || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: order.customer || {
        name: order.shippingAddress?.name || 'Cliente não identificado',
        email: order.customerEmail || 'email@exemplo.com',
        cpf: order.customerCpf || '000.000.000-00',
        phone: order.customerPhone || '(00) 00000-0000'
      },
      items: order.items || [],
      shippingAddress: order.shippingAddress || {
        cep: '',
        street: '',
        number: '',
        neighborhood: '',
        city: '',
        state: ''
      },
      payment: {
        method: order.payment?.method || (order.paymentMethod as 'credit-card' | 'pix' | 'boleto') || 'credit-card',
        status: order.payment?.status || 'pending',
        card: order.payment?.card
      },
      status: order.status || 'pending',
      total: order.total || 0,
      createdAt: order.createdAt || new Date().toISOString(),
      updatedAt: order.updatedAt || new Date().toISOString()
    }));
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    throw error;
  }
};

export const getOrderById = async (orderId: string): Promise<Order> => {
  try {
    const order = await orderService.getOrderDetails(orderId);
    return {
      id: order._id,
      orderNumber: order.orderNumber || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: order.customer || {
        name: order.shippingAddress?.name || 'Cliente não identificado',
        email: order.customerEmail || 'email@exemplo.com',
        cpf: order.customerCpf || '000.000.000-00',
        phone: order.customerPhone || '(00) 00000-0000'
      },
      items: order.items || [],
      shippingAddress: order.shippingAddress || {
        cep: '',
        street: '',
        number: '',
        neighborhood: '',
        city: '',
        state: ''
      },
      payment: {
        method: order.payment?.method || (order.paymentMethod as 'credit-card' | 'pix' | 'boleto') || 'credit-card',
        status: order.payment?.status || 'pending',
        card: order.payment?.card
      },
      status: order.status || 'pending',
      total: order.total || 0,
      createdAt: order.createdAt || new Date().toISOString(),
      updatedAt: order.updatedAt || new Date().toISOString()
    };
  } catch (error) {
    console.error(`Erro ao buscar pedido ${orderId}:`, error);
    throw error;
  }
};

export const createOrder = async (orderData: {
  items: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
    image: string;
  }>;
  customer: {
    name: string;
    email: string;
    cpf: string;
    phone: string;
  };
  shippingAddress: {
    cep: string;
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
  };
  payment: {
    method: 'credit-card' | 'pix' | 'boleto';
    status: 'pending' | 'approved' | 'cancelled' | 'refunded';
    card?: {
      lastFour: string;
      installments: number;
    };
  };
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  total: number;
}): Promise<Order> => {
  try {
    const newOrder = await orderService.createOrder(orderData);
    return {
      id: newOrder._id,
      orderNumber: newOrder.orderNumber || `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      customer: newOrder.customer,
      items: newOrder.items,
      shippingAddress: newOrder.shippingAddress,
      payment: newOrder.payment,
      status: newOrder.status || 'pending',
      total: newOrder.total,
      createdAt: newOrder.createdAt || new Date().toISOString(),
      updatedAt: newOrder.updatedAt || new Date().toISOString()
    };
  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    throw error;
  }
};

// Função para formatar a data no formato dd/mm/yyyy
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR');
};

// Função para obter a cor do status do pedido
export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'processing':
      return 'bg-blue-100 text-blue-800';
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'cancelled':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Função para formatar o status do pedido para exibição
export const formatStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    'pending': 'Pendente',
    'processing': 'Em processamento',
    'completed': 'Concluído',
    'cancelled': 'Cancelado'
  };
  return statusMap[status] || status;
};
