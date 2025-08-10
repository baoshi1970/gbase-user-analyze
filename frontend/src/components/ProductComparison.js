import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

const API_BASE_URL = 'http://localhost:3001/api';

function ProductComparison() {
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [comparisonData, setComparisonData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (selectedProducts.length >= 2) {
      fetchComparisonData();
    }
  }, [selectedProducts]);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/products`);
      setProducts(response.data.data);
    } catch (error) {
      console.error('Error fetching products:', error);
      setError('获取产品列表失败');
    }
  };

  const fetchComparisonData = async () => {
    if (selectedProducts.length < 2) return;

    try {
      setLoading(true);
      const productIds = selectedProducts.join(',');
      const response = await axios.get(`${API_BASE_URL}/product-comparison?products=${productIds}`);
      setComparisonData(response.data.data);
    } catch (err) {
      setError('获取对比数据失败: ' + err.message);
      console.error('Error fetching comparison data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSelect = (productId) => {
    if (selectedProducts.includes(productId)) {
      setSelectedProducts(selectedProducts.filter(id => id !== productId));
    } else if (selectedProducts.length < 4) { // 最多选择4个产品对比
      setSelectedProducts([...selectedProducts, productId]);
    }
  };

  const formatComparisonData = () => {
    if (!comparisonData) return [];
    
    return Object.keys(comparisonData).map(productId => ({
      name: comparisonData[productId].product.displayName,
      totalUsers: comparisonData[productId].metrics.totalUsers,
      activeUsers: comparisonData[productId].metrics.activeUsers,
      userGrowth: comparisonData[productId].metrics.userGrowth,
      totalBots: comparisonData[productId].metrics.totalBots,
      totalMessages: comparisonData[productId].metrics.totalMessages,
      avgBotsPerUser: parseFloat(comparisonData[productId].metrics.avgBotsPerUser),
      avgMessagesPerUser: parseFloat(comparisonData[productId].metrics.avgMessagesPerUser),
      color: comparisonData[productId].product.color
    }));
  };

  const formatRadarData = () => {
    if (!comparisonData) return [];
    
    const maxValues = {
      totalUsers: Math.max(...Object.values(comparisonData).map(p => p.metrics.totalUsers)),
      activeUsers: Math.max(...Object.values(comparisonData).map(p => p.metrics.activeUsers)),
      totalBots: Math.max(...Object.values(comparisonData).map(p => p.metrics.totalBots)),
      totalMessages: Math.max(...Object.values(comparisonData).map(p => p.metrics.totalMessages)),
      userGrowth: Math.max(...Object.values(comparisonData).map(p => p.metrics.userGrowth))
    };

    return Object.keys(comparisonData).map(productId => {
      const product = comparisonData[productId];
      return {
        product: product.product.displayName,
        totalUsers: (product.metrics.totalUsers / maxValues.totalUsers) * 100,
        activeUsers: (product.metrics.activeUsers / Math.max(maxValues.activeUsers, 1)) * 100,
        totalBots: (product.metrics.totalBots / Math.max(maxValues.totalBots, 1)) * 100,
        totalMessages: (product.metrics.totalMessages / Math.max(maxValues.totalMessages, 1)) * 100,
        userGrowth: (product.metrics.userGrowth / Math.max(maxValues.userGrowth, 1)) * 100
      };
    });
  };

  return (
    <div className="product-comparison">
      <h2>产品对比分析</h2>
      
      {/* 产品选择 */}
      <div className="product-selection">
        <h3>选择要对比的产品 (2-4个):</h3>
        <div className="product-checkboxes">
          {products.map(product => (
            <label key={product.id} className="product-checkbox">
              <input
                type="checkbox"
                checked={selectedProducts.includes(product.id)}
                onChange={() => handleProductSelect(product.id)}
                disabled={!selectedProducts.includes(product.id) && selectedProducts.length >= 4}
              />
              <span 
                className="product-checkbox-label"
                style={{ 
                  borderColor: product.color,
                  ...(selectedProducts.includes(product.id) && {
                    backgroundColor: product.color + '15', // 添加更浅的透明度
                    color: product.color,
                    borderWidth: '2px'
                  })
                }}
              >
                <span 
                  className="product-indicator" 
                  style={{ backgroundColor: product.color }}
                ></span>
                {product.displayName}
              </span>
            </label>
          ))}
        </div>
        <p className="selection-hint">
          已选择 {selectedProducts.length} 个产品 
          {selectedProducts.length < 2 && " (至少选择2个产品)"}
          {selectedProducts.length >= 4 && " (最多4个产品)"}
        </p>
      </div>

      {selectedProducts.length < 2 && (
        <div className="no-comparison">
          <p>请至少选择2个产品进行对比分析</p>
        </div>
      )}

      {loading && <div className="loading">正在加载对比数据...</div>}
      {error && <div className="error">{error}</div>}

      {comparisonData && selectedProducts.length >= 2 && (
        <div className="comparison-content">
          {/* 基础指标对比 */}
          <div className="comparison-charts">
            <div className="chart-card">
              <h3>用户数量对比</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formatComparisonData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="totalUsers" fill="#1890ff" name="总用户数" />
                  <Bar dataKey="activeUsers" fill="#52c41a" name="活跃用户数" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>使用情况对比</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formatComparisonData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="totalBots" fill="#722ed1" name="Bot总数" />
                  <Bar dataKey="totalMessages" fill="#fa8c16" name="消息总数" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="chart-card">
              <h3>平均使用强度</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={formatComparisonData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="avgBotsPerUser" fill="#13c2c2" name="人均Bot数" />
                  <Bar dataKey="avgMessagesPerUser" fill="#eb2f96" name="人均消息数" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* 雷达图综合对比 */}
            <div className="chart-card">
              <h3>综合能力雷达图</h3>
              <ResponsiveContainer width="100%" height={400}>
                <RadarChart data={formatRadarData()}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="product" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  {Object.keys(comparisonData).map((productId, index) => {
                    const product = comparisonData[productId];
                    return (
                      <Radar
                        key={productId}
                        name={product.product.displayName}
                        dataKey={product.product.displayName}
                        stroke={product.product.color}
                        fill={product.product.color}
                        fillOpacity={0.1}
                        strokeWidth={2}
                      />
                    );
                  })}
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 详细对比表格 */}
          <div className="comparison-table-card">
            <h3>详细指标对比</h3>
            <div className="comparison-table">
              <table>
                <thead>
                  <tr>
                    <th>产品</th>
                    <th>总用户数</th>
                    <th>活跃用户</th>
                    <th>本月新增</th>
                    <th>Bot总数</th>
                    <th>消息总数</th>
                    <th>人均Bot</th>
                    <th>人均消息</th>
                    <th>存储总量</th>
                  </tr>
                </thead>
                <tbody>
                  {formatComparisonData().map((product, index) => (
                    <tr key={index}>
                      <td>
                        <span 
                          className="product-indicator" 
                          style={{ backgroundColor: product.color }}
                        ></span>
                        {product.name}
                      </td>
                      <td>{product.totalUsers}</td>
                      <td>{product.activeUsers}</td>
                      <td>{product.userGrowth}</td>
                      <td>{product.totalBots}</td>
                      <td>{product.totalMessages}</td>
                      <td>{product.avgBotsPerUser}</td>
                      <td>{product.avgMessagesPerUser}</td>
                      <td>{comparisonData[Object.keys(comparisonData)[index]].metrics.totalStorage}MB</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProductComparison;