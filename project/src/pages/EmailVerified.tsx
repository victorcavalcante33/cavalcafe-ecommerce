import { Link } from 'react-router-dom';

export default function EmailVerified() {
  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center p-4 sm:p-6">
      <div className="bg-white rounded-lg shadow-md p-6 sm:p-8 max-w-xs sm:max-w-sm md:max-w-md w-full text-center">
        <img 
          src="/logo.png" 
          alt="CAVALCAFÉ Logo" 
          className="w-20 sm:w-24 mx-auto mb-4 sm:mb-6"
        />
        
        <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-green-100 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 sm:h-12 sm:w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        
        <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mt-4 sm:mt-6">Email verificado com sucesso!</h2>
        <p className="mt-3 sm:mt-4 text-gray-600 text-sm sm:text-base">
          Sua conta foi ativada e você já pode aproveitar todos os recursos da CAVALCAFÉ.
        </p>
        
        <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4">
          <Link
            to="/login"
            className="block w-full bg-[#6b4226] text-white py-2.5 sm:py-3 px-4 rounded-lg hover:bg-[#5a371e] transition duration-200 text-sm sm:text-base font-medium"
          >
            Fazer login
          </Link>
          
          <Link
            to="/"
            className="block w-full bg-gray-100 text-[#3e2a1d] py-2.5 sm:py-3 px-4 rounded-lg hover:bg-gray-200 transition duration-200 text-sm sm:text-base"
          >
            Ir para a página inicial
          </Link>
        </div>
      </div>
    </div>
  );
}