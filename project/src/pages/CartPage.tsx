import { Link } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';

export default function CartPage() {
  const { 
    cartItems, 
    removeFromCart, 
    updateQuantity, 
    cartTotal, 
    totalItems, 
    clearCart 
  } = useCart();

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateQuantity(itemId, newQuantity);
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#f5f0e1] pt-24 pb-12 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8 text-center">
          <h1 className="text-3xl font-bold text-[#3e2a1d] mb-4">Seu carrinho está vazio</h1>
          <p className="text-[#6b4226] mb-8">Parece que você ainda não adicionou nenhum item ao carrinho.</p>
          <Link 
            to="/dashboard" 
            className="inline-block bg-[#6b4226] hover:bg-[#3e2a1d] text-white px-6 py-3 rounded-lg transition-colors"
          >
            Continuar Comprando
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f0e1] pt-24 pb-12 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold text-[#3e2a1d] mb-8">Seu Carrinho</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Lista de itens */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Cabeçalho da tabela */}
              <div className="hidden md:grid grid-cols-12 bg-[#f8f5f0] p-4 border-b">
                <div className="col-span-5 font-medium text-[#3e2a1d]">Produto</div>
                <div className="col-span-2 font-medium text-[#3e2a1d] text-center">Preço</div>
                <div className="col-span-3 font-medium text-[#3e2a1d] text-center">Quantidade</div>
                <div className="col-span-2 font-medium text-[#3e2a1d] text-right">Total</div>
              </div>
              
              {/* Lista de itens */}
              {cartItems.map((item) => (
                <div key={item.id} className="p-4 border-b last:border-b-0">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                    {/* Imagem e nome */}
                    <div className="md:col-span-5 flex items-center">
                      <img 
                        src={item.image} 
                        alt={item.name} 
                        className="w-20 h-20 object-cover rounded-md mr-4"
                      />
                      <div>
                        <h3 className="font-medium text-[#3e2a1d]">{item.name}</h3>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-sm text-red-600 hover:text-red-800 mt-1"
                        >
                          Remover
                        </button>
                      </div>
                    </div>
                    
                    {/* Preço unitário */}
                    <div className="md:col-span-2 text-center">
                      <span className="md:hidden text-sm text-gray-500">Preço: </span>
                      R$ {item.price.toFixed(2).replace('.', ',')}
                    </div>
                    
                    {/* Quantidade */}
                    <div className="md:col-span-3">
                      <div className="flex items-center justify-center">
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center border rounded-l-md hover:bg-gray-100"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value) || 1)}
                          className="w-12 h-8 border-t border-b text-center"
                        />
                        <button 
                          onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center border rounded-r-md hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    
                    {/* Total do item */}
                    <div className="md:col-span-2 text-right font-medium">
                      <span className="md:hidden text-sm text-gray-500">Total: </span>
                      R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Limpar carrinho */}
              <div className="p-4 border-t flex justify-end">
                <button 
                  onClick={clearCart}
                  className="text-sm text-red-600 hover:text-red-800"
                >
                  Limpar Carrinho
                </button>
              </div>
            </div>
          </div>
          
          {/* Resumo do pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-[#3e2a1d] mb-4">Resumo do Pedido</h2>
              
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'itens'})</span>
                  <span>R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
                </div>
                
                <div className="border-t pt-4">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>R$ {cartTotal.toFixed(2).replace('.', ',')}</span>
                  </div>
                </div>
                
                <Link 
                  to="/checkout"
                  className="block w-full bg-[#6b4226] hover:bg-[#3e2a1d] text-white py-3 rounded-lg transition-colors mt-6 text-center"
                >
                  Finalizar Compra
                </Link>
                
                <Link 
                  to="/dashboard" 
                  className="block text-center text-[#6b4226] hover:underline mt-4"
                >
                  Continuar Comprando
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
