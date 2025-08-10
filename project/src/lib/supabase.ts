// Arquivo adaptador para substituir o Supabase pelo backend MongoDB
// Este arquivo mantém a mesma interface para evitar quebrar o código atual

const API_URL = 'http://localhost:5000/api';

// Objeto que simula a interface do Supabase para permitir a migração gradual
export const supabase = {
  auth: {
    signUp: async ({ email, password, options }: any) => {
      try {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password,
            fullName: options?.data?.full_name || ''
          })
        });

        const data = await response.json();
        
        if (!response.ok) {
          return {
            data: null,
            error: { message: data.error || 'Erro no cadastro' }
          };
        }

        return {
          data: { user: { id: data.userId } },
          error: null
        };
      } catch (error: any) {
        return {
          data: null,
          error: { message: error.message || 'Erro na conexão com o servidor' }
        };
      }
    },

    signIn: async ({ email, password }: any) => {
      try {
        const response = await fetch(`${API_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        
        if (!response.ok) {
          return {
            data: null,
            error: { message: data.error || 'Credenciais inválidas' }
          };
        }

        return {
          data: { user: data.user },
          error: null
        };
      } catch (error: any) {
        return {
          data: null,
          error: { message: error.message || 'Erro na conexão com o servidor' }
        };
      }
    },

    signOut: async () => {
      // Implementação local de logout (só limpa o estado no frontend)
      return { error: null };
    }
  },

  from: (table: string) => {
    return {
      upsert: async (data: any, options: any) => {
        try {
          const response = await fetch(`${API_URL}/${table}`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
          });

          const result = await response.json();
          
          if (!response.ok) {
            return { error: result.error || 'Erro ao salvar dados' };
          }

          return { error: null };
        } catch (error: any) {
          return { error: error.message || 'Erro na conexão com o servidor' };
        }
      },
      
      // Adicione outros métodos conforme necessário
    };
  }
};