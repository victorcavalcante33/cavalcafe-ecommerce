import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import toast from 'react-hot-toast';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');
      if (!token) {
        setStatus('error');
        setErrorMessage('Token de verificação não encontrado.');
        return;
      }

      try {
        // Fazer a chamada para verificar o token
        const response = await fetch(`http://localhost:5000/api/auth/verify-email?token=${token}`);
        
        // O backend pode redirecionar diretamente, mas caso não ocorra, verificamos o status
        if (response.redirected) {
          // Se o backend redirecionou, seguimos o redirecionamento
          window.location.href = response.url;
          return;
        }
        
        if (response.ok) {
          setStatus('success');
          setTimeout(() => {
            navigate('/email-verified');
          }, 2000);
        } else {
          const data = await response.json();
          setStatus('error');
          setErrorMessage(data.error || 'Erro ao verificar o email.');
        }
      } catch (error) {
        console.error('Erro na verificação:', error);
        setStatus('error');
        setErrorMessage('Não foi possível conectar ao servidor.');
      }
    };

    verifyToken();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 max-w-xs sm:max-w-sm md:max-w-md w-full text-center">
        <img 
          src="/logo.png" 
          alt="CAVALCAFÉ Logo" 
          className="w-20 sm:w-24 mx-auto mb-4 sm:mb-6"
        />

        {status === 'loading' && (
          <div className="my-6 sm:my-8">
            <div className="animate-spin mx-auto">
              <Coffee size={32} className="text-[#6b4226] sm:w-9 sm:h-9" />
            </div>
            <p className="mt-4 text-[#3e2a1d] text-sm sm:text-base">Verificando seu email...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="my-6 sm:my-8">
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#3e2a1d] mt-4">Email verificado com sucesso!</h2>
            <p className="mt-2 text-gray-600 text-sm sm:text-base">Redirecionando para a página de confirmação...</p>
          </div>
        )}

        {status === 'error' && (
          <div className="my-6 sm:my-8">
            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 sm:h-10 sm:w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-[#3e2a1d] mt-4">Erro na verificação</h2>
            <p className="mt-2 text-gray-600 text-sm sm:text-base">{errorMessage}</p>
            <div className="mt-5 sm:mt-6">
              <Link to="/login" className="text-[#6b4226] hover:underline text-sm sm:text-base font-medium">
                Voltar para o login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}