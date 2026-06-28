import React from 'react';
import { motion } from 'framer-motion';

const ProductSelector = ({ products, activeIndex, onSelect }) => {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 dark-glass-panel px-6 py-3 rounded-full">
      {products.map((p, idx) => {
        const isActive = activeIndex === idx;
        return (
          <button
            key={p._id}
            onClick={() => onSelect(idx)}
            className="group relative flex flex-col items-center gap-2 outline-none"
          >
            <div 
              className={`w-10 h-10 rounded-full bg-cover bg-center border-2 transition-all duration-300 ${isActive ? 'border-white scale-110' : 'border-transparent hover:border-white/50 opacity-70 hover:opacity-100'}`}
              style={{ backgroundImage: `url(${p.folderPath}/${p.finalImage})` }}
            />
            {isActive && (
              <motion.div 
                 layoutId="activeIndicator"
                 className="absolute -bottom-2 w-1.5 h-1.5 rounded-full bg-white"
                 transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ProductSelector;
