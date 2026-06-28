import React, { useRef, useState, useEffect } from 'react';
import { useScroll, useTransform, useMotionValueEvent, motion } from 'framer-motion';

const ProductHeroScroll = ({ product }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [images, setImages] = useState([]);
  const [imagesLoaded, setImagesLoaded] = useState(false);

  const frameCount = product.frameCount || 176;

  // Preload images for current product sequence
  useEffect(() => {
    let isMounted = true;
    const preloadImages = async () => {
      setImagesLoaded(false);
      const loadedImages = [];
      let loadedCount = 0;

      for (let i = 1; i <= frameCount; i++) {
        const img = new Image();
        // Assuming formatting: "ezgif-frame-001.jpg"
        const paddedIndex = i.toString().padStart(3, '0');
        img.src = `${product.folderPath}/ezgif-frame-${paddedIndex}.jpg`;
        
        await new Promise((resolve) => {
          img.onload = () => {
            loadedImages.push(img);
            loadedCount++;
            resolve();
          };
          img.onerror = () => {
            loadedImages.push(null);
            resolve();
          };
        });
      }

      if (isMounted) {
        setImages(loadedImages);
        setImagesLoaded(true);
      }
    };

    preloadImages();
    return () => { isMounted = false; };
  }, [product.folderPath, frameCount]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Calculate the current frame index (0 to frameCount - 1)
  const frameIndex = useTransform(scrollYProgress, [0, 1], [0, frameCount - 1]);

  useEffect(() => {
    if (imagesLoaded && images.length > 0 && canvasRef.current) {
      const render = (index) => {
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        const img = images[Math.round(index)];

        if (img) {
          // Responsive scaling covering bounds
          const ratio = Math.max(canvas.width / img.width, canvas.height / img.height);
          const x = (canvas.width - img.width * ratio) / 2;
          const y = (canvas.height - img.height * ratio) / 2;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, img.width, img.height, x, y, img.width * ratio, img.height * ratio);
        }
      };
      
      // Render first frame immediately upon load
      render(Math.max(0, Math.floor(frameIndex.get())));

      // Subscribe to scroll value changes and request animation frames
      const unsubscribe = frameIndex.on("change", (latest) => {
        requestAnimationFrame(() => render(latest));
      });

      return () => unsubscribe();
    }
  }, [imagesLoaded, images, frameIndex]);

  // Handle Resize setup for Canvas
  useEffect(() => {
    const handleResize = () => {
      if (canvasRef.current) {
        // Match CSS width and height mappings precisely to avoid pixelation
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div ref={containerRef} className="relative h-[400vh] w-full bg-black">
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
        {!imagesLoaded && (
          <div className="absolute inset-0 flex items-center justify-center z-10 text-white flex-col gap-4">
             <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
             <p className="font-sans font-medium">Pouring freshness...</p>
          </div>
        )}
        <canvas 
          ref={canvasRef} 
          className="w-full h-full object-cover transition-opacity duration-1000 origin-center"
          style={{ opacity: imagesLoaded ? 1 : 0 }}
        />
        
        {/* Scrollytelling content layers */}
        <div className="absolute inset-0 pointer-events-none flex flex-col justify-between py-24 pb-32 z-20 mix-blend-difference px-8 md:px-24">
           <motion.h1 
             style={{ opacity: useTransform(scrollYProgress, [0, 0.1], [1, 0]) }}
             className="text-white text-5xl md:text-8xl font-bold uppercase tracking-tighter"
           >
             {product.title}
           </motion.h1>

           <motion.div 
             style={{ opacity: useTransform(scrollYProgress, [0.85, 1], [0, 1]) }}
             className="text-white self-end flex flex-col items-end text-right"
           >
             <h2 className="text-4xl md:text-6xl font-bold">${product.price}</h2>
             <p className="text-xl md:text-2xl mt-4 max-w-sm font-light">{product.description}</p>
           </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductHeroScroll;
