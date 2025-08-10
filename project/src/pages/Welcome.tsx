import { Link } from 'react-router-dom';

export default function Welcome() {
  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4 py-6 sm:py-8">
      <div className="max-w-xs sm:max-w-sm md:max-w-md w-full bg-white rounded-lg shadow-lg p-6 sm:p-8">
        <div className="text-center mb-6 sm:mb-8">
          <img 
            src="/logo.png" 
            alt="CAVALCAFÉ Logo" 
            className="w-24 sm:w-32 mx-auto mb-4 sm:mb-6"
          />
          <h2 className="text-xl sm:text-2xl font-bold text-[#3e2a1d] mb-1 sm:mb-2">Bem-vindo à CAVALCAFÉ</h2>
          <p className="text-[#6b4226] text-sm sm:text-base">O melhor café artesanal do Brasil</p>
        </div>
        
        <div className="space-y-3 sm:space-y-4">
          <Link 
            to="/login"
            className="block w-full bg-[#6b4226] hover:bg-[#3e2a1d] text-white py-2.5 sm:py-3 rounded-lg text-center transition-colors text-sm sm:text-base font-medium"
          >
            Entrar
          </Link>
          <Link 
            to="/register"
            className="block w-full bg-[#a5a58d] hover:bg-[#8a8a73] text-white py-2.5 sm:py-3 rounded-lg text-center transition-colors text-sm sm:text-base font-medium"
          >
            Criar conta
          </Link>
        </div>
      </div>
    </div>
  );
}