import { Link } from 'react-router-dom';

export default function RegisterConfirm() {
  return (
    <div className="min-h-screen bg-[#f5f0e1] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <img 
          src="/logo.png"
          alt="CAVALCAFÉ Logo" 
          className="w-24 mx-auto mb-6"
        />
        <h2 className="text-2xl font-bold text-[#3e2a1d] mb-4">Verifique seu e-mail</h2>
        <p className="text-[#6b4226] mb-6">
          Enviamos um link de verificação para o e-mail cadastrado. 
          Verifique sua caixa de entrada e clique no link para ativar sua conta.
        </p>
        <Link 
          to="/login"
          className="inline-block bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-3 rounded-lg transition-colors"
        >
          Voltar para login
        </Link>
      </div>
    </div>
  );
}