import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts, setActiveProduct } from '../store/productSlice';
import { addToCart } from '../store/cartSlice';
import ProductHeroScroll from '../components/ProductHeroScroll';
import ProductSelector from '../components/ProductSelector';
import { ShoppingBag } from 'lucide-react';

const Home = () => {
  const dispatch = useDispatch();
  const { products, activeProductIndex, loading } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const activeProduct = products[activeProductIndex];

  const handleAddToCart = () => {
    if(activeProduct) {
      dispatch(addToCart({ ...activeProduct, qty: 1 }));
    }
  };

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-black text-white">Loading Rituals...</div>;
  }

  if (!activeProduct) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-zinc-900 text-white p-8 text-center">
         <h1 className="text-4xl font-bold mb-4">Welcome to Healthy Rituals</h1>
         <p className="text-xl text-zinc-400 max-w-lg mb-8">The store is currently being setup. No active sequences were found in the database.</p>
         <p className="text-lg text-zinc-500">Please sign in as an Administrator and visit the Dashboard to upload product sequences!</p>
      </div>
    );
  }

  return (
    <div className="relative bg-black transition-colors duration-1000">
      
      {/* The Scrollytelling Component */}
      <ProductHeroScroll key={activeProduct._id} product={activeProduct} />

      {/* Floating Add to Cart CTA */}
      <div className="fixed bottom-24 right-8 z-40">
        <button 
          onClick={handleAddToCart}
          className="group relative flex items-center justify-center bg-white text-black font-bold uppercase tracking-wider px-8 py-4 rounded-full overflow-hidden shadow-2xl hover:scale-105 transition-transform duration-300"
        >
          <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-black/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1s_infinite]"></span>
          <ShoppingBag className="mr-2 w-5 h-5" />
          Add to Ritual
        </button>
      </div>

      <ProductSelector 
        products={products} 
        activeIndex={activeProductIndex} 
        onSelect={(idx) => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          dispatch(setActiveProduct(idx));
        }} 
      />
    </div>
  );
};

export default Home;
