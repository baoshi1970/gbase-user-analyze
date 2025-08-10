import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const API_BASE_URL = 'http://localhost:3001/api';

function MultiProductOverview() {
  const [overview, setOverview] = useState(null);
  const [productHealth, setProductHealth] = useState(null);
  const [userOverlap, setUserOverlap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMultiProductData();
  }, []);

  const fetchMultiProductData = async () => {
    try {
      setLoading(true);
      const [overviewRes, healthRes, overlapRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/multi-product-overview`),
        axios.get(`${API_BASE_URL}/product-health`),
        axios.get(`${API_BASE_URL}/user-overlap`)
      ]);

      setOverview(overviewRes.data.data);
      setProductHealth(healthRes.data.data);
      setUserOverlap(overlapRes.data.data);
    } catch (err) {
      setError('获取数据失败: ' + err.message);
      console.error('Error fetching multi-product data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatProductStats = (productStats) => {
    return Object.keys(productStats).map(productId => ({
      id: productId,
      name: productStats[productId].name,
      users: productStats[productId].totalUsers,
      active: productStats[productId].activeUsers.last30days,
      bots: productStats[productId].usage.totalBots,
      messages: productStats[productId].usage.totalMessages,
      color: productStats[productId].color
    }));
  };

  const formatHealthScores = (healthData) => {
    return Object.keys(healthData).map(productId => ({
      name: healthData[productId].productName,
      score: healthData[productId].score,
      totalUsers: healthData[productId].metrics.totalUsers,
      activityRate: parseFloat(healthData[productId].metrics.activityRate)
    }));
  };

  if (loading) {
    return <div className="loading">正在加载多产品数据...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="multi-product-overview">
      <h2>多产品概览</h2>
      
      {/* 总体统计 */}
      {overview && (
        <div className="stats-summary">
          <div className="stat-card">
            <h3>总用户数</h3>
            <p className="value">{overview.totalUsers}</p>
          </div>
          <div className="stat-card">
            <h3>产品数量</h3>
            <p className="value">{overview.totalProducts}</p>
          </div>
          <div className="stat-card">
            <h3>独立用户</h3>
            <p className="value">{overview.crossProductStats.totalUniqueUsers}</p>
          </div>
          <div className="stat-card">
            <h3>跨产品用户</h3>
            <p className="value">{overview.crossProductStats.sharedUsers}</p>
          </div>
        </div>
      )}

      <div className="charts-container">
        {/* 产品用户分布 */}
        {overview && (
          <div className="chart-card">
            <h3>各产品用户分布</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={formatProductStats(overview.productStats)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="users" fill="#1890ff" name="总用户数" />
                <Bar dataKey="active" fill="#52c41a" name="30天活跃用户" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 产品健康度评分 */}
        {productHealth && (
          <div className="chart-card">
            <h3>产品健康度评分</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={formatHealthScores(productHealth)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value, name) => {
                  if (name === '健康度评分') return [`${value}分`, name];
                  return [value, name];
                }} />
                <Bar dataKey="score" fill="#722ed1" name="健康度评分" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 用户重叠热力图 */}
        {userOverlap && userOverlap.length > 0 && (
          <div className="chart-card">
            <h3>产品间用户重叠分析</h3>
            <div className="overlap-table">
              <table>
                <thead>
                  <tr>
                    <th>产品A</th>
                    <th>产品B</th>
                    <th>重叠用户数</th>
                    <th>重叠率</th>
                  </tr>
                </thead>
                <tbody>
                  {userOverlap.map((overlap, index) => (
                    <tr key={index}>
                      <td>{overlap.productA}</td>
                      <td>{overlap.productB}</td>
                      <td>{overlap.overlapUsers}</td>
                      <td>
                        {((overlap.overlapUsers / Math.min(overlap.productAUsers, overlap.productBUsers)) * 100).toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 产品详细对比 */}
        {overview && (
          <div className="chart-card product-comparison-grid">
            <h3>产品详细对比</h3>
            <div className="product-cards">
              {formatProductStats(overview.productStats).map(product => (
                <div key={product.id} className="product-card" style={{ borderLeftColor: product.color }}>
                  <h4>{product.name}</h4>
                  <div className="product-metrics">
                    <div className="metric">
                      <span className="metric-label">用户数</span>
                      <span className="metric-value">{product.users}</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">30天活跃</span>
                      <span className="metric-value">{product.active}</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">Bot数量</span>
                      <span className="metric-value">{product.bots}</span>
                    </div>
                    <div className="metric">
                      <span className="metric-label">消息数量</span>
                      <span className="metric-value">{product.messages}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default MultiProductOverview;