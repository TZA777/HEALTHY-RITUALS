import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

// Fetch all public products
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get('http://localhost:5000/api/products');
      return data;
    } catch (error) {
      if (error.response && error.response.data.message) {
        return rejectWithValue(error.response.data.message);
      } else {
        return rejectWithValue(error.message);
      }
    }
  }
);

// Create a new product configuration (Admin)
export const createProduct = createAsyncThunk(
  'products/createProduct',
  async (productData, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      
      const { data } = await axios.post('http://localhost:5000/api/products', productData, config);
      return data;
    } catch (error) {
      if (error.response && error.response.data.message) {
         return rejectWithValue(error.response.data.message);
      } else {
         return rejectWithValue(error.message);
      }
    }
  }
);

// Delete a product (Admin)
export const deleteProduct = createAsyncThunk(
  'products/deleteProduct',
  async (productId, { getState, rejectWithValue }) => {
    try {
      const { auth: { userInfo } } = getState();
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };
      await axios.delete(`http://localhost:5000/api/products/${productId}`, config);
      return productId;
    } catch (error) {
      if (error.response && error.response.data.message) {
         return rejectWithValue(error.response.data.message);
      } else {
         return rejectWithValue(error.message);
      }
    }
  }
);

const initialState = {
  products: [],
  loading: false,
  error: null,
  activeProductIndex: 0,
};

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setActiveProduct: (state, action) => {
      state.activeProductIndex = action.payload;
    }
  },
  extraReducers: (builder) => {
    // Fetch Products
    builder.addCase(fetchProducts.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(fetchProducts.fulfilled, (state, action) => {
      state.loading = false;
      state.products = action.payload;
      // Reset active index if list shrinks below current target
      if(state.activeProductIndex >= action.payload.length) {
         state.activeProductIndex = Math.max(0, action.payload.length - 1);
      }
    });
    builder.addCase(fetchProducts.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });

    // Create Product
    builder.addCase(createProduct.fulfilled, (state, action) => {
      state.products.push(action.payload);
    });

    // Delete Product
    builder.addCase(deleteProduct.fulfilled, (state, action) => {
      state.products = state.products.filter(p => p._id !== action.payload);
      if(state.activeProductIndex >= state.products.length) {
         state.activeProductIndex = Math.max(0, state.products.length - 1);
      }
    });
  },
});

export const { setActiveProduct } = productSlice.actions;
export default productSlice.reducer;
