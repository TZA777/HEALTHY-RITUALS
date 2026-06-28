import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Trash2, Upload, Loader2, Play } from 'lucide-react';
import { fetchProducts, createProduct, deleteProduct, setActiveProduct } from '../store/productSlice';

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);
  const { products } = useSelector((state) => state.products);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [sequenceFiles, setSequenceFiles] = useState(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/');
    } else {
      dispatch(fetchProducts());
    }
  }, [userInfo, navigate, dispatch]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
       setSequenceFiles(e.target.files);
    }
  };

  const handleAddSequence = async (e) => {
    e.preventDefault();
    if (!sequenceFiles || sequenceFiles.length === 0) {
      alert("Please select a directory of image sequences.");
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);

      // Generate a URL friendly folder key from the title
      const folderKey = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

      // 1. Upload the massive frame array to Multer
      const formData = new FormData();
      formData.append('folderKey', folderKey);
      
      // Append all selected files dynamically
      for(let i = 0; i < sequenceFiles.length; i++) {
         formData.append('frames', sequenceFiles[i]);
      }

      const uploadConfig = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo.token}`,
        },
        onUploadProgress: (progressEvent) => {
           const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
           setUploadProgress(percentCompleted);
        }
      };

      const uploadResponse = await axios.post('http://localhost:5000/api/upload/sequence', formData, uploadConfig);
      
      const { folderPath, frameCount, finalImage } = uploadResponse.data;

      // 2. Dispatch the product details structurally to MongoDB
      await dispatch(createProduct({
        title,
        description,
        price: Number(price),
        folderPath,
        frameCount,
        finalImage
      })).unwrap();

      alert('Product and Sequence established successfully!');
      
      // Reset form natively
      setTitle('');
      setDescription('');
      setPrice(0);
      setSequenceFiles(null);
      document.getElementById('directory-upload').value = null;

    } catch (err) {
      console.error(err);
      alert(err.message || 'Failed to upload sequence.');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (id) => {
     if(window.confirm('Are you sure you wish to delete this sequence permanently?')) {
        await dispatch(deleteProduct(id));
     }
  };

  return (
    <div className="bg-zinc-50 min-h-screen pt-24 pb-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Form: New Product Sequence Upload */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-8 rounded-3xl sticky top-24">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
               <Upload className="w-5 h-5 mr-3 text-primary" /> Create Sequence
            </h2>
            
            <form onSubmit={handleAddSequence} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1 text-zinc-600">Product Title</label>
                <input 
                  type="text" required
                  value={title} onChange={e => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-primary outline-none transition" 
                  placeholder="Vanilla Extract" 
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-zinc-600">Price ($)</label>
                <input 
                  type="number" required min="0" step="0.01"
                  value={price} onChange={e => setPrice(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-primary outline-none transition" 
                />
              </div>

              <div>
                 <label className="block text-sm font-medium mb-2 text-zinc-600">Target Folder Sequences</label>
                 
                 <div className="relative border-2 border-dashed border-zinc-300 rounded-xl p-4 text-center hover:bg-zinc-100 transition cursor-pointer overflow-hidden">
                    <input 
                      id="directory-upload"
                      type="file" 
                      required 
                      webkitdirectory="true" 
                      directory="true" 
                      multiple
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="text-zinc-500 font-medium text-sm flex flex-col items-center">
                       <Play className="w-8 h-8 mb-2 text-zinc-400" />
                       {sequenceFiles ? (
                          <span className="text-primary font-bold">{sequenceFiles.length} Frames Queued</span>
                       ) : (
                          <span>Click or Drag an Asset Directory Here</span>
                       )}
                    </div>
                 </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-zinc-600">Product Description</label>
                <textarea 
                  required rows="3"
                  value={description} onChange={e => setDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-zinc-300 focus:ring-2 focus:ring-primary outline-none resize-none transition" 
                  placeholder="Enter details about this ritual..."
                ></textarea>
              </div>
              
              <button 
                type="submit" 
                disabled={isUploading}
                className="w-full bg-black text-white font-bold py-3.5 rounded-xl hover:bg-zinc-800 transition disabled:opacity-50 relative overflow-hidden"
              >
                {isUploading ? (
                   <span className="flex items-center justify-center">
                     <Loader2 className="w-5 h-5 animate-spin mr-2" />
                     Extracting Frames ({uploadProgress}%)
                   </span>
                ) : 'Launch Map Sequence'}
                
                {isUploading && (
                   <div className="absolute bottom-0 left-0 h-1 object-cover bg-primary transition-all duration-300" style={{ width: `${uploadProgress}%`}}></div>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Existing Products Database Matrix */}
        <div className="lg:col-span-2">
           <h2 className="text-3xl font-extrabold text-zinc-900 mb-8 lowercase tracking-tight flex items-center justify-between">
              live_sequences
           </h2>
           
           {products.length === 0 ? (
             <div className="w-full h-64 border-2 border-dashed border-zinc-300 rounded-3xl flex items-center justify-center text-zinc-500 font-medium">
                No active configurations found in the Mongoose registry.
             </div>
           ) : (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {products.map(p => (
                  <div key={p._id} className="glass-panel p-4 rounded-2xl flex flex-col group relative overflow-hidden">
                     <div 
                       className="w-full h-48 bg-cover bg-center rounded-xl mb-4 transition-transform duration-700 group-hover:scale-105"
                       style={{ backgroundImage: `url(${p.folderPath}/${p.finalImage})` }}
                     >
                       
                     </div>
                     <h3 className="font-bold text-xl uppercase tracking-wider">{p.title}</h3>
                     
                     <div className="flex justify-between items-center mt-2 text-zinc-600">
                       <span className="font-bold text-black">${p.price}</span>
                       <span className="text-xs bg-zinc-200 px-2 py-1 rounded-md">{p.frameCount} frames dynamically extracted</span>
                     </div>
                     
                     <p className="text-sm mt-3 text-zinc-500 line-clamp-2">{p.description}</p>
                     
                     {/* Action Dock */}
                     <div className="mt-4 pt-4 border-t border-zinc-200 flex justify-between items-center">
                        <button 
                           onClick={() => {
                             dispatch(setActiveProduct(products.findIndex(pr => pr._id === p._id)));
                             navigate("/");
                           }}
                           className="text-sm font-bold text-primary hover:text-black transition"
                        >
                           Preview Sequence
                        </button>
                        
                        <button 
                           onClick={() => handleDelete(p._id)}
                           className="w-8 h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition"
                        >
                           <Trash2 className="w-4 h-4" />
                        </button>
                     </div>
                  </div>
                ))}
             </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
