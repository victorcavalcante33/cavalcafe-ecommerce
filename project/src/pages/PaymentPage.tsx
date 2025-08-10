import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { toast } from 'react-toastify';

export default function PaymentPage() {
  const { cartItems, cartTotal, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'credit-card' | 'pix' | 'boleto'>('credit-card');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    cpf: '',
    phone: '',
    cep: '',
    street: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: '',
    state: '',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: '',
    installments: 1,
  });
  const navigate = useNavigate();

  // Carregar dados do usuário do localStorage se disponível
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user) {
      setFormData(prev => ({
        ...prev,
        fullName: user.fullName || '',
        email: user.email || '',
        cpf: user.cpf || '',
      }));
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (cartItems.length === 0) {
      toast.error('Seu carrinho está vazio');
      return;
    }

    // Validar campos obrigatórios
    const requiredFields = [
      'fullName', 'email', 'cpf', 'phone', 'cep', 'street', 
      'number', 'neighborhood', 'city', 'state'
    ] as const;
    
    const missingFields = requiredFields.filter(field => !formData[field]);
    
    if (missingFields.length > 0) {
      toast.error(`Preencha todos os campos obrigatórios: ${missingFields.join(', ')}`);
      return;
    }

    // Validar CPF (apenas verifica se tem 11 dígitos)
    const cpfDigits = formData.cpf.replace(/\D/g, '');
    if (cpfDigits.length !== 11) {
      toast.error('CPF inválido');
      return;
    }

    // Validar e-mail
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error('E-mail inválido');
      return;
    }

    // Se for cartão de crédito, validar dados do cartão
    if (paymentMethod === 'credit-card') {
      const cardNumber = formData.cardNumber.replace(/\s/g, '');
      const cardExpiry = formData.cardExpiry.split('/');
      
      if (cardNumber.length !== 16) {
        toast.error('Número do cartão inválido');
        return;
      }
      
      if (cardExpiry.length !== 2 || cardExpiry[0].length !== 2 || cardExpiry[1].length !== 2) {
        toast.error('Data de validade inválida');
        return;
      }
      
      if (!formData.cardCvv || formData.cardCvv.length < 3) {
        toast.error('CVV inválido');
        return;
      }
      
      if (!formData.cardName.trim()) {
        toast.error('Nome no cartão é obrigatório');
        return;
      }
    }

    setLoading(true);

    try {
      // Preparar dados do pedido
      const orderData = {
        items: cartItems.map(item => ({
          id: item.id.toString(),
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image || ''
        })),
        customer: {
          name: formData.fullName,
          email: formData.email,
          cpf: formData.cpf,
          phone: formData.phone
        },
        shippingAddress: {
          cep: formData.cep,
          street: formData.street,
          number: formData.number,
          complement: formData.complement || '',
          neighborhood: formData.neighborhood,
          city: formData.city,
          state: formData.state,
        },
        payment: {
          method: paymentMethod,
          ...(paymentMethod === 'credit-card' ? {
            card: {
              lastFour: formData.cardNumber.slice(-4),
              installments: formData.installments
            }
          } : {})
        },
        status: 'pending',
        total: cartTotal,
        createdAt: new Date().toISOString()
      };

      // Simular criação do pedido (substituir por chamada real à API)
      console.log('Dados do pedido:', orderData);
      
      // Simular atraso de rede
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Criar ID de pedido simulado
      const orderId = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      
      // Simular resposta da API
      const order = {
        ...orderData,
        id: orderId,
        status: 'processing', // ou 'pending' dependendo do método de pagamento
        payment: {
          ...orderData.payment,
          status: paymentMethod === 'credit-card' ? 'approved' : 'pending'
        }
      };
      
      // Limpar carrinho após sucesso
      clearCart();
      
      // Redirecionar para página de confirmação
      navigate(`/order-confirmation/${orderId}`, { 
        state: { order } 
      });
      
      toast.success('Pedido realizado com sucesso!');
    } catch (error) {
      console.error('Erro ao finalizar pedido:', error);
      toast.error('Erro ao processar pagamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  // Buscar endereço pelo CEP
  const fetchAddressByCep = async (cep: string) => {
    try {
      const cleanedCep = cep.replace(/\D/g, '');
      if (cleanedCep.length !== 8) return;
      
      const response = await fetch(`https://viacep.com.br/ws/${cleanedCep}/json/`);
      const data = await response.json();
      
      if (!data.erro) {
        setFormData(prev => ({
          ...prev,
          street: data.logradouro,
          neighborhood: data.bairro,
          city: data.localidade,
          state: data.uf,
        }));
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
    }
  };

  // Formatar CPF
  const formatCpf = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(\-\d{2})\d+?$/, '$1');
  };

  // Formatar número do cartão
  const formatCardNumber = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{4})(?=\d)/g, '$1 ')
      .trim();
  };

  // Formatar data de validade
  const formatExpiryDate = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{2})(\d)/, '$1/$2')
      .replace(/(\/\d{2})\d+?$/, '$1');
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-3xl font-bold text-[#3e2a1d] mb-4">Seu carrinho está vazio</h1>
          <p className="text-[#6b4226] mb-8">Adicione itens ao carrinho para prosseguir com o pagamento.</p>
          <button 
            onClick={() => navigate('/dashboard')}
            className="bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-3 rounded-lg transition-colors"
          >
            Continuar Comprando
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e1] py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[#3e2a1d] mb-8">Finalizar Compra</h1>
        
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário de pagamento */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-bold text-[#3e2a1d] mb-6">Informações de Contato</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CPF</label>
                  <input
                    type="text"
                    name="cpf"
                    value={formData.cpf}
                    onChange={(e) => {
                      e.target.value = formatCpf(e.target.value);
                      handleInputChange(e);
                    }}
                    maxLength={14}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
              </div>

              <h2 className="text-xl font-bold text-[#3e2a1d] mb-6">Endereço de Entrega</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div className="md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                  <input
                    type="text"
                    name="cep"
                    value={formData.cep}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, '');
                      setFormData(prev => ({
                        ...prev,
                        cep: value.replace(/(\d{5})(\d{3})/, '$1-$2')
                      }));
                      
                      if (value.length === 8) {
                        fetchAddressByCep(value);
                      }
                    }}
                    maxLength={9}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Rua</label>
                  <input
                    type="text"
                    name="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Número</label>
                  <input
                    type="text"
                    name="number"
                    value={formData.number}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Complemento</label>
                  <input
                    type="text"
                    name="complement"
                    value={formData.complement}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                  <input
                    type="text"
                    name="neighborhood"
                    value={formData.neighborhood}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                    required
                  >
                    <option value="">Selecione</option>
                    <option value="AC">Acre</option>
                    <option value="AL">Alagoas</option>
                    <option value="AP">Amapá</option>
                    <option value="AM">Amazonas</option>
                    <option value="BA">Bahia</option>
                    <option value="CE">Ceará</option>
                    <option value="DF">Distrito Federal</option>
                    <option value="ES">Espírito Santo</option>
                    <option value="GO">Goiás</option>
                    <option value="MA">Maranhão</option>
                    <option value="MT">Mato Grosso</option>
                    <option value="MS">Mato Grosso do Sul</option>
                    <option value="MG">Minas Gerais</option>
                    <option value="PA">Pará</option>
                    <option value="PB">Paraíba</option>
                    <option value="PR">Paraná</option>
                    <option value="PE">Pernambuco</option>
                    <option value="PI">Piauí</option>
                    <option value="RJ">Rio de Janeiro</option>
                    <option value="RN">Rio Grande do Norte</option>
                    <option value="RS">Rio Grande do Sul</option>
                    <option value="RO">Rondônia</option>
                    <option value="RR">Roraima</option>
                    <option value="SC">Santa Catarina</option>
                    <option value="SP">São Paulo</option>
                    <option value="SE">Sergipe</option>
                    <option value="TO">Tocantins</option>
                  </select>
                </div>
              </div>

              <h2 className="text-xl font-bold text-[#3e2a1d] mb-6">Método de Pagamento</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="credit-card"
                    name="paymentMethod"
                    checked={paymentMethod === 'credit-card'}
                    onChange={() => setPaymentMethod('credit-card')}
                    className="h-4 w-4 text-[#6b4226] focus:ring-[#6b4226]"
                  />
                  <label htmlFor="credit-card" className="ml-2 block text-sm font-medium text-gray-700">
                    Cartão de Crédito
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="pix"
                    name="paymentMethod"
                    checked={paymentMethod === 'pix'}
                    onChange={() => setPaymentMethod('pix')}
                    className="h-4 w-4 text-[#6b4226] focus:ring-[#6b4226]"
                  />
                  <label htmlFor="pix" className="ml-2 block text-sm font-medium text-gray-700">
                    PIX
                  </label>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="radio"
                    id="boleto"
                    name="paymentMethod"
                    checked={paymentMethod === 'boleto'}
                    onChange={() => setPaymentMethod('boleto')}
                    className="h-4 w-4 text-[#6b4226] focus:ring-[#6b4226]"
                  />
                  <label htmlFor="boleto" className="ml-2 block text-sm font-medium text-gray-700">
                    Boleto Bancário
                  </label>
                </div>
              </div>

              {paymentMethod === 'credit-card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Número do Cartão</label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={(e) => {
                        e.target.value = formatCardNumber(e.target.value);
                        handleInputChange(e);
                      }}
                      maxLength={19}
                      placeholder="0000 0000 0000 0000"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome no Cartão</label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                      required
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Validade</label>
                      <input
                        type="text"
                        name="cardExpiry"
                        value={formData.cardExpiry}
                        onChange={(e) => {
                          e.target.value = formatExpiryDate(e.target.value);
                          handleInputChange(e);
                        }}
                        maxLength={5}
                        placeholder="MM/AA"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">CVV</label>
                      <input
                        type="text"
                        name="cardCvv"
                        value={formData.cardCvv}
                        onChange={(e) => {
                          e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
                          handleInputChange(e);
                        }}
                        maxLength={4}
                        placeholder="000"
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                        required
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Parcelas</label>
                    <select
                      name="installments"
                      value={formData.installments}
                      onChange={handleInputChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-[#6b4226] focus:border-[#6b4226]"
                      required
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num => (
                        <option key={num} value={num}>
                          {num}x de R$ {(cartTotal / num).toFixed(2).replace('.', ',')} {num > 1 ? '(sem juros)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
              
              {paymentMethod === 'pix' && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-yellow-700">
                        Após confirmar o pedido, você será redirecionado para realizar o pagamento via PIX.
                        O pedido será confirmado após a confirmação do pagamento.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              {paymentMethod === 'boleto' && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <p className="text-sm text-yellow-700">
                        Após confirmar o pedido, você poderá imprimir ou salvar o boleto bancário.
                        O pedido será confirmado após a confirmação do pagamento, que pode levar até 3 dias úteis.
                      </p>
                    </div>
                  </div>
                </div>
              )}
              
              <div className="mt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full bg-[#6b4226] hover:bg-[#3e2a1d] text-white py-3 px-4 rounded-md transition-colors ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
                >
                  {loading ? 'Processando...' : 'Confirmar Pedido'}
                </button>
              </div>
            </div>
          </div>
          
          {/* Resumo do pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-bold text-[#3e2a1d] mb-4">Resumo do Pedido</h2>
              
              <div className="space-y-4 mb-6">
                {cartItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center border-b pb-2">
                    <div className="flex items-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-md overflow-hidden mr-3">
                        {item.image && (
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{item.name}</h3>
                        <p className="text-sm text-gray-500">{item.quantity}x R$ {item.price.toFixed(2).replace('.', ',')}</p>
                      </div>
                    </div>
                    <span className="font-medium">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                  </div>
                ))}
              </div>
              
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
                </div>
                <div className="flex justify-between">
                  <span>Frete</span>
                  <span>Grátis</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2">
                  <span>Total</span>
                  <span>R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
                </div>
              </div>
              
              <div className="mt-6 text-xs text-gray-500">
                <p className="mb-2">Ao confirmar o pedido, você concorda com nossos Termos de Uso e Política de Privacidade.</p>
                <p>Seu pedido será processado imediatamente após a confirmação do pagamento.</p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
