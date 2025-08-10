import { User } from '../hooks/useAuth';

const API_BASE_URL = '/api';

interface LoginResponse {
  user: User;
  token: string;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResponse> {
    console.log('[api] === INICIANDO REQUISIÇÃO DE LOGIN ===');
    console.log('[api] Endpoint:', `${API_BASE_URL}/auth/login`);
    console.log('[api] Dados do login:', { email, password: '***' });
    
    try {
      console.log('[api] Enviando requisição para o servidor...');
      let response;
      try {
        console.log(`[api] Iniciando requisição para: ${API_BASE_URL}/auth/login`);
        console.log('[api] Headers:', {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        });
        
        const startTime = Date.now();
        response = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify({ email, password }),
          credentials: 'include',
          mode: 'cors'
        });
        const endTime = Date.now();
        
        console.log(`[api] Tempo de resposta: ${endTime - startTime}ms`);
      } catch (fetchError) {
        console.error('[api] Erro na requisição fetch:', fetchError);
        // Verifica se é um erro de CORS
        if (fetchError instanceof TypeError && fetchError.message.includes('Failed to fetch')) {
          throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão e se o servidor está rodando.');
        }
        throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.');
      }

      console.log('[api] === RESPOSTA RECEBIDA ===');
      console.log('[api] URL da resposta:', response.url);
      console.log('[api] Status:', response.status, response.statusText);
      console.log('[api] Headers da resposta:');
      response.headers.forEach((value, key) => {
        console.log(`  ${key}: ${value}`);
      });
      
      // Verifica se a resposta foi redirecionada
      if (response.redirected) {
        console.warn('[api] A requisição foi redirecionada para:', response.url);
      }
      
      // Tenta fazer o parse do JSON, mesmo em caso de erro
      let responseData;
      try {
        const responseText = await response.text();
        console.log('[api] Resposta bruta:', responseText);
        
        if (!responseText) {
          throw new Error('Resposta vazia do servidor');
        }
        
        responseData = JSON.parse(responseText);
        console.log('[api] Dados da resposta (JSON):', JSON.stringify(responseData, null, 2));
      } catch (jsonError) {
        console.error('[api] Erro ao fazer parse do JSON:', jsonError);
        
        // Se for um erro de sintaxe JSON, tenta obter mais detalhes
        if (jsonError instanceof SyntaxError) {
          throw new Error('Resposta inválida do servidor: formato de dados incorreto');
        }
        
        // Se o status for 200 mas não conseguimos fazer o parse, há um problema
        if (response.ok) {
          throw new Error('Erro ao processar a resposta do servidor');
        }
        
        // Se for outro erro, verifica o status HTTP
        if (response.status === 401) {
          throw new Error('Credenciais inválidas');
        } else if (response.status >= 500) {
          throw new Error('Erro interno do servidor. Tente novamente mais tarde.');
        } else if (response.status >= 400) {
          throw new Error('Requisição inválida. Verifique os dados e tente novamente.');
        } else {
          throw new Error('Erro inesperado ao processar a resposta do servidor');
        }
      }

      if (!response.ok) {
        console.error('[api] Erro na resposta da API:', {
          status: response.status,
          statusText: response.statusText,
          data: responseData
        });
        
        // Tenta obter uma mensagem de erro amigável
        let errorMessage = 'Falha no login. Verifique suas credenciais.';
        
        if (responseData) {
          if (typeof responseData === 'object') {
            errorMessage = responseData.error || 
                         responseData.message || 
                         JSON.stringify(responseData);
          } else if (typeof responseData === 'string') {
            errorMessage = responseData;
          }
        }
        
        throw new Error(errorMessage);
      }

      // Valida a estrutura da resposta
      if (!responseData || typeof responseData !== 'object') {
        console.error('[api] Resposta inválida (não é um objeto):', responseData);
        throw new Error('Formato de resposta inesperado do servidor');
      }
      
      if (!responseData.token) {
        console.error('[api] Token não encontrado na resposta:', responseData);
        throw new Error('Token de autenticação não recebido');
      }
      
      if (!responseData.user) {
        console.error('[api] Dados do usuário não encontrados na resposta:', responseData);
        throw new Error('Dados do usuário não recebidos');
      }

      console.log('[api] Login processado com sucesso!');
      return responseData;
    } catch (error) {
      console.error('Erro durante a requisição de login:', error);
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Ocorreu um erro inesperado durante o login.');
    }
  },

  async getCurrentUser(token: string): Promise<User> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Falha ao carregar informações do usuário');
      }

      return response.json();
    } catch (error) {
      console.error('Erro ao buscar informações do usuário:', error);
      throw error;
    }
  }
};

export default {
  auth: authService
};
