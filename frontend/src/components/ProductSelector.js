import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

function ProductSelector({ selectedProduct, onProductChange, showAllOption = true }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/products`);
      setProducts(response.data.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleProductChange = (event) => {
    const value = event.target.value;
    onProductChange(value === 'all' ? null : value);
  };

  if (loading) {
    return <div className="product-selector loading">加载产品列表...</div>;
  }

  return (
    <div className="product-selector">
      <label htmlFor="product-select">选择产品：</label>
      <select 
        id="product-select"
        value={selectedProduct || 'all'} 
        onChange={handleProductChange}
        className="product-select"
      >
        {showAllOption && (
          <option value="all">所有产品</option>
        )}
        {products.map(product => (
          <option key={product.id} value={product.id}>
            {product.displayName}
          </option>
        ))}
      </select>
      
      {selectedProduct && (
        <div className="selected-product-info">
          <span 
            className="product-indicator" 
            style={{ 
              backgroundColor: products.find(p => p.id === selectedProduct)?.color || '#1890ff' 
            }}
          ></span>
          <span className="product-name">
            {products.find(p => p.id === selectedProduct)?.displayName || selectedProduct}
          </span>
        </div>
      )}
    </div>
  );
}

export default ProductSelector;