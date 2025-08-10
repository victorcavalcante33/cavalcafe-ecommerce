// Configuração base da API
const API_BASE_URL = 'http://localhost:5000/api';

// Função auxiliar para fazer requisições à API
async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  // Obter o token de autenticação do usuário logado
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  
  // Configurar cabeçalhos padrão
  const headers = new Headers(options.headers || {});
  
  // Adicionar token de autenticação se disponível
  if (user && user.id) {
    headers.set('Authorization', `Bearer ${user.id}`);
  }
  
  // Configurar o tipo de conteúdo como JSON por padrão
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  
  // Fazer a requisição
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });
  
  // Verificar se a resposta é JSON
  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.indexOf('application/json') !== -1;
  
  // Processar a resposta
  if (!response.ok) {
    // Se for um erro de autenticação, redirecionar para o login
    if (response.status === 401) {
      // Limpar dados do usuário
      localStorage.removeItem('user');
      // Redirecionar para a página de login
      window.location.href = '/login';
    }
    
    // Tentar extrair a mensagem de erro da resposta
    let errorMessage = 'Ocorreu um erro na requisição';
    if (isJson) {
      const errorData = await response.json();
      errorMessage = errorData.error || errorData.message || errorMessage;
    }
    
    throw new Error(errorMessage);
  }
  
  // Retornar os dados da resposta
  return isJson ? response.json() : response.text();
}

// Serviço para gerenciar pedidos
export const orderService = {
  // Criar um novo pedido
  async createOrder(orderData: {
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
  }) {
    return fetchAPI('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },
  
  // Listar todos os pedidos do usuário
  async listOrders() {
    return fetchAPI('/orders');
  },
  
  // Obter detalhes de um pedido específico
  async getOrderDetails(orderId: string) {
    return fetchAPI(`/orders/${orderId}`);
  },
  
  // Atualizar o status de um pedido
  async updateOrderStatus(orderId: string, status: string) {
    return fetchAPI(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },
};

export default {
  orderService,
};
