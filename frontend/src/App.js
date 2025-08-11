import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, ResponsiveContainer } from 'recharts';
import ProductSelector from './components/ProductSelector';
import MultiProductOverview from './components/MultiProductOverview';
import ProductComparison from './components/ProductComparison';
import TimeWindowSelector from './components/TimeWindowSelector';
import UserSearch from './components/UserSearch';
import UserDetails from './components/UserDetails';
import UserImport from './components/UserImport';
import Login from './components/Login';

const API_BASE_URL = 'http://localhost:3001/api';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [currentView, setCurrentView] = useState('overview'); // 'overview', 'single', 'compare', 'users', 'import'
  const [selectedTimeWindow, setSelectedTimeWindow] = useState('last7days');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [overview, setOverview] = useState(null);
  const [userTypes, setUserTypes] = useState(null);
  const [userActivity, setUserActivity] = useState(null);
  const [userUsage, setUserUsage] = useState(null);
  const [usageByType, setUsageByType] = useState(null);
  const [monthlyTrend, setMonthlyTrend] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // 检查是否已登录
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      setIsAuthenticated(true);
      setUser(JSON.parse(userData));
      // 设置axios默认header
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [selectedProduct, selectedTimeWindow, isAuthenticated]);

  const handleProductChange = (productId) => {
    setSelectedProduct(productId);
    if (productId) {
      setCurrentView('single');
    } else {
      setCurrentView('overview');
    }
  };

  const handleTimeWindowChange = (timeWindow, customData = null) => {
    if (timeWindow === 'custom' && customData) {
      setSelectedTimeWindow({
        id: 'custom',
        customData: customData
      });
    } else {
      setSelectedTimeWindow(timeWindow);
    }
  };

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setShowUserDetails(true);
  };

  const handleCloseUserDetails = () => {
    setShowUserDetails(false);
    setSelectedUser(null);
  };

  const handleLogin = (token, userData) => {
    setIsAuthenticated(true);
    setUser(userData);
    // 设置axios默认header
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setIsAuthenticated(false);
    setUser(null);
  };

  const fetchAllData = async () => {
    try {
      setLoading(true);
      let queryParams = new URLSearchParams();
      
      if (selectedProduct) {
        queryParams.append('product', selectedProduct);
      }
      
      // 处理时间窗口参数
      if (selectedTimeWindow && selectedTimeWindow.id === 'custom' && selectedTimeWindow.customData) {
        queryParams.append('timeWindow', 'custom');
        queryParams.append('startDate', selectedTimeWindow.customData.startDate);
        queryParams.append('endDate', selectedTimeWindow.customData.endDate);
      } else if (selectedTimeWindow && selectedTimeWindow !== 'last7days') {
        queryParams.append('timeWindow', selectedTimeWindow);
      }
      
      const queryString = queryParams.toString();
      const query = queryString ? `?${queryString}` : '';
      
      const [
        overviewRes,
        userTypesRes,
        userActivityRes,
        userUsageRes,
        usageByTypeRes,
        monthlyTrendRes
      ] = await Promise.all([
        axios.get(`${API_BASE_URL}/overview${query}`),
        axios.get(`${API_BASE_URL}/user-types${query}`),
        axios.get(`${API_BASE_URL}/user-activity${query}`),
        axios.get(`${API_BASE_URL}/user-usage${query}`),
        axios.get(`${API_BASE_URL}/usage-by-type${query}`),
        axios.get(`${API_BASE_URL}/monthly-trend${query}`)
      ]);

      setOverview(overviewRes.data.data);
      setUserTypes(userTypesRes.data.data);
      setUserActivity(userActivityRes.data.data);
      setUserUsage(userUsageRes.data.data);
      setUsageByType(usageByTypeRes.data.data);
      setMonthlyTrend(monthlyTrendRes.data.data);
    } catch (err) {
      setError('获取数据失败: ' + err.message);
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatUserTypeData = (userTypes) => {
    if (!userTypes) return [];
    return Object.keys(userTypes).map(type => ({
      name: getTypeLabel(type),
      value: parseInt(userTypes[type].count),
      percentage: userTypes[type].percentage
    }));
  };

  const formatUsageDistribution = (distribution, label) => {
    if (!distribution) return [];
    return Object.keys(distribution).map(range => ({
      name: range,
      value: distribution[range],
      label: label
    }));
  };

  const getTypeLabel = (type) => {
    const labels = {
      personal: '个人用户',
      enterprise: '企业用户',
      education: '教育机构',
      government: '政府机关',
      nonprofit: '非营利组织',
      unknown: '未知类型'
    };
    return labels[type] || type;
  };

  const renderSingleProductView = () => (
    <>
      {/* 总体统计卡片 */}
      {overview && (
        <div className="stats-cards">
          <div className="stat-card">
            <h3>总用户数</h3>
            <p className="value">{overview.totalUsers}</p>
          </div>
          <div className="stat-card">
            <h3>今日活跃</h3>
            <p className="value">{overview.activity?.activeToday || 0}</p>
          </div>
          <div className="stat-card">
            <h3>7天活跃</h3>
            <p className="value">{overview.activity?.activeLast7Days || 0}</p>
          </div>
          <div className="stat-card">
            <h3>30天活跃</h3>
            <p className="value">{overview.activity?.activeLast30Days || 0}</p>
          </div>
          <div className="stat-card">
            <h3>总Bot数量</h3>
            <p className="value">{overview.usage?.totalBots || 0}</p>
          </div>
          <div className="stat-card">
            <h3>总消息数量</h3>
            <p className="value">{overview.usage?.totalMessages || 0}</p>
          </div>
        </div>
      )}

      <div className="charts-container">
        {/* 用户类型分布 */}
        {userTypes && (
          <div className="chart-card">
            <h3>用户类型分布</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={formatUserTypeData(userTypes)}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({name, percentage}) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {formatUserTypeData(userTypes).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Bot数量分布 */}
        {userUsage && (
          <div className="chart-card">
            <h3>Bot数量分布</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={formatUsageDistribution(userUsage.botDistribution, 'Bot数量')}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#0088FE" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 消息数量分布 */}
        {userUsage && (
          <div className="chart-card">
            <h3>消息数量分布</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={formatUsageDistribution(userUsage.messageDistribution, '消息数量')}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#00C49F" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 存储使用分布 */}
        {userUsage && (
          <div className="chart-card">
            <h3>存储使用分布</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={formatUsageDistribution(userUsage.storageDistribution, '存储使用')}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#FFBB28" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 月度注册趋势 */}
        {monthlyTrend && monthlyTrend.length > 0 && (
          <div className="chart-card">
            <h3>月度注册趋势</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="newUsers" stroke="#8884d8" name="新用户" />
                <Line type="monotone" dataKey="cumulativeUsers" stroke="#82ca9d" name="累计用户" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 各类型用户使用情况对比 */}
        {usageByType && (
          <div className="chart-card">
            <h3>各类型用户平均使用情况</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={Object.keys(usageByType).map(type => ({
                type: getTypeLabel(type),
                avgBots: parseFloat(usageByType[type].avgBots),
                avgMessages: parseFloat(usageByType[type].avgMessages) / 100, // 缩放显示
                avgStorage: parseFloat(usageByType[type].avgStorage)
              }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis />
                <Tooltip formatter={(value, name) => {
                  if (name === 'avgMessages') return [value * 100, '平均消息数'];
                  if (name === 'avgBots') return [value, '平均Bot数'];
                  if (name === 'avgStorage') return [value, '平均存储(MB)'];
                  return [value, name];
                }} />
                <Legend />
                <Bar dataKey="avgBots" fill="#8884d8" name="平均Bot数" />
                <Bar dataKey="avgMessages" fill="#82ca9d" name="平均消息数(÷100)" />
                <Bar dataKey="avgStorage" fill="#ffc658" name="平均存储(MB)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </>
  );

  // 如果未登录，显示登录页面
  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  if (loading) {
    return <div className="loading">正在加载数据...</div>;
  }

  if (error) {
    return <div className="error">{error}</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h1>GBase用户分析系统</h1>
        <p>基于邮箱后缀的用户分类与使用情况分析 - 多产品通用平台</p>
        <div style={{ position: 'absolute', top: '1rem', right: '1rem' }}>
          <span style={{ marginRight: '1rem', color: '#666' }}>
            欢迎，{user?.username} ({user?.role})
          </span>
          <button 
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            退出登录
          </button>
        </div>
      </div>

      {/* 控制面板 */}
      <div className="control-panel">
        {/* 产品选择器 */}
        <ProductSelector 
          selectedProduct={selectedProduct} 
          onProductChange={handleProductChange}
          showAllOption={true}
        />
      </div>

      {/* 视图切换标签 */}
      <div className="tab-container">
        <div className="tab-buttons">
          <button 
            className={`tab-button ${currentView === 'overview' ? 'active' : ''}`}
            onClick={() => setCurrentView('overview')}
          >
            多产品概览
          </button>
          <button 
            className={`tab-button ${currentView === 'single' ? 'active' : ''}`}
            onClick={() => setCurrentView('single')}
          >
            {selectedProduct ? '单产品分析' : '选择产品分析'}
          </button>
          <button 
            className={`tab-button ${currentView === 'compare' ? 'active' : ''}`}
            onClick={() => setCurrentView('compare')}
          >
            产品对比
          </button>
          <button 
            className={`tab-button ${currentView === 'users' ? 'active' : ''}`}
            onClick={() => setCurrentView('users')}
          >
            用户详情
          </button>
          {user?.role === 'admin' && (
            <button 
              className={`tab-button ${currentView === 'import' ? 'active' : ''}`}
              onClick={() => setCurrentView('import')}
            >
              导入数据
            </button>
          )}
        </div>
      </div>

      {/* 时间窗口选择器 - 只在单产品分析时显示 */}
      {currentView === 'single' && (
        <div className="time-window-container">
          <TimeWindowSelector
            selectedTimeWindow={selectedTimeWindow}
            onTimeWindowChange={handleTimeWindowChange}
            showCustom={true}
          />
        </div>
      )}

      {/* 渲染对应的视图 */}
      {currentView === 'overview' && <MultiProductOverview />}
      {currentView === 'single' && selectedProduct && renderSingleProductView()}
      {currentView === 'single' && !selectedProduct && (
        <div className="no-selection">
          <p>请先选择一个产品进行分析</p>
        </div>
      )}
      {currentView === 'compare' && <ProductComparison />}
      {currentView === 'users' && (
        <UserSearch 
          selectedProduct={selectedProduct}
          onUserSelect={handleUserSelect}
        />
      )}
      {currentView === 'import' && user?.role === 'admin' && <UserImport />}

      {/* 用户详情弹窗 */}
      {showUserDetails && selectedUser && (
        <UserDetails 
          user={selectedUser}
          selectedProduct={selectedProduct}
          onClose={handleCloseUserDetails}
        />
      )}
    </div>
  );
}

export default App;