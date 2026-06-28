import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, User as UserIcon, LogOut } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/authSlice';

const Navbar = () => {
  const dispatch = useDispatch();
  const { cartItems } = useSelector((state) => state.cart);
  const { userInfo } = useSelector((state) => state.auth);

  const logoutHandler = () => {
    dispatch(logout());
  };

  return (
    <header className="fixed top-0 w-full z-50 transition-all duration-300 dark-glass-panel border-b-0 border-t-0 shadow-none bg-zinc-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center">
            <span className="text-2xl font-bold text-white tracking-widest uppercase">Healthy Rituals</span>
          </Link>
          
          <nav className="flex items-center space-x-8">
            <Link to="/" className="text-zinc-200 hover:text-white transition font-medium">Home</Link>
            
            <Link to="/checkout" className="relative text-zinc-200 hover:text-white transition group">
              <ShoppingCart className="w-6 h-6" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center group-hover:scale-110 transition-transform">
                  {cartItems.reduce((acc, item) => acc + item.qty, 0)}
                </span>
              )}
            </Link>

            {userInfo ? (
              <div className="relative group flex items-center space-x-4">
                <span className="text-zinc-300 font-medium capitalize">{userInfo.name}</span>
                {userInfo.role === 'admin' && (
                  <Link to="/admin" className="text-zinc-400 hover:text-white text-sm">Dashboard</Link>
                )}
                <button onClick={logoutHandler} className="text-zinc-400 hover:text-white transition">
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => window.dispatchEvent(new CustomEvent('openAuthModal'))}
                className="flex items-center space-x-2 text-zinc-200 hover:text-white transition"
              >
                <UserIcon className="w-5 h-5" />
                <span className="font-medium">Sign In</span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
