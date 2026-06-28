import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearCart, removeFromCart } from '../store/cartSlice';
import { Check, Trash2 } from 'lucide-react';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    // Scroll to top on load
    window.scrollTo(0, 0);
  }, []);

  const totalAmount = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0);

  const placeOrderHandler = async () => {
    if (!userInfo) {
      window.dispatchEvent(new CustomEvent('openAuthModal'));
      return;
    }
    
    // In production, execute axios post to /api/orders here
    /*
    await axios.post('http://localhost:5000/api/orders', {
      orderItems: cartItems.map(item => ({ product: item._id, qty: item.qty, price: item.price })),
      totalAmount
    }, { headers: { Authorization: `Bearer ${userInfo.token}` } });
    */
    
    alert('Order Placed Successfully!');
    dispatch(clearCart());
    navigate('/');
  };

  return (
    <div className="bg-zinc-50 min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-extrabold text-zinc-900 mb-8 lowercase tracking-tight">your_cart</h1>
        
        {cartItems.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-3xl">
            <h2 className="text-2xl font-bold text-zinc-500 mb-4">Your ritual remains empty.</h2>
            <button onClick={() => navigate('/')} className="text-primary hover:underline font-bold text-lg">
              Return to products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item._id} className="glass-panel p-4 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={`${item.folderPath}/${item.finalImage}`} 
                      alt={item.title} 
                      className="w-20 h-20 object-cover rounded-xl border border-zinc-200"
                    />
                    <div>
                      <h3 className="font-bold text-lg">{item.title}</h3>
                      <p className="text-zinc-500">${item.price}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-6">
                    <span className="font-medium bg-zinc-100 px-3 py-1 rounded-full">Qty: {item.qty}</span>
                    <button 
                      onClick={() => dispatch(removeFromCart(item._id))}
                      className="text-red-500 hover:text-red-700 transition"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="md:col-span-1">
              <div className="glass-panel p-6 rounded-3xl sticky top-24">
                <h2 className="text-2xl font-bold mb-6">Summary</h2>
                <div className="space-y-3 text-zinc-600 mb-6">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>Free</span>
                  </div>
                  <div className="border-t pt-3 flex justify-between text-xl font-bold text-black border-zinc-200">
                    <span>Total</span>
                    <span>${totalAmount.toFixed(2)}</span>
                  </div>
                </div>
                
                <button 
                   onClick={placeOrderHandler}
                   className="w-full relative flex items-center justify-center bg-black text-white font-bold tracking-wider px-6 py-4 rounded-xl overflow-hidden shadow-xl hover:scale-105 transition-transform duration-300"
                >
                  <Check className="w-5 h-5 mr-2" />
                  Proceed to Checkout
                </button>
                {!userInfo && (
                  <p className="text-xs text-center text-zinc-400 mt-4">You will be asked to sign in.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Checkout;
