import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const API_BASE_URL = 'http://localhost:3001/api';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

function UserDetails({ user, selectedProduct, onClose }) {
  const [userDetails, setUserDetails] = useState(null);
  const [enterpriseStats, setEnterpriseStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      fetchUserDetails();
      if (user.email && !isPersonalEmail(user.email)) {
        fetchEnterpriseStats();
      }
    }
  }, [user, selectedProduct]);

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const queryParams = selectedProduct ? `?product=${selectedProduct}` : '';
      const response = await axios.get(`${API_BASE_URL}/user-details/${user.id}${queryParams}`);
      setUserDetails(response.data.data);
    } catch (err) {
      setError('获取用户详情失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnterpriseStats = async () => {
    try {
      const domain = user.email.split('@')[1];
      const queryParams = new URLSearchParams();
      queryParams.append('enterprise', domain);
      if (selectedProduct) {
        queryParams.append('product', selectedProduct);
      }
      
      const response = await axios.get(`${API_BASE_URL}/enterprise-stats?${queryParams.toString()}`);
      setEnterpriseStats(response.data.data);
    } catch (err) {
      console.error('获取企业统计失败:', err);
    }
  };

  const isPersonalEmail = (email) => {
    const personalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'qq.com', '163.com', '126.com'];
    const domain = email.split('@')[1];
    return personalDomains.includes(domain);
  };

  const formatUserType = (userType) => {
    const typeMap = {
      'personal': '个人用户',
      'enterprise': '企业用户',
      'education': '教育用户',
      'government': '政府用户',
      'nonprofit': '非营利组织'
    };
    return typeMap[userType] || userType;
  };

  const getActivityStatus = (daysSinceLastActive) => {
    if (daysSinceLastActive <= 1) return { status: '今日活跃', color: '#52c41a' };
    if (daysSinceLastActive <= 7) return { status: '近期活跃', color: '#1890ff' };
    if (daysSinceLastActive <= 30) return { status: '一般活跃', color: '#faad14' };
    return { status: '不活跃', color: '#f5222d' };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getUsageData = () => {
    if (!userDetails) return [];
    
    return [
      { name: 'Bot数量', value: userDetails.stats.botCount, color: '#1890ff' },
      { name: '消息数量', value: userDetails.stats.messageCount, color: '#52c41a' },
      { name: '存储使用(MB)', value: userDetails.stats.storageUsed, color: '#faad14' }
    ];
  };

  if (loading) {
    return (
      <div className="user-details-modal">
        <div className="modal-backdrop" onClick={onClose}></div>
        <div className="modal-content">
          <div className="loading">加载用户详情中...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-details-modal">
        <div className="modal-backdrop" onClick={onClose}></div>
        <div className="modal-content">
          <div className="error">{error}</div>
          <button onClick={onClose}>关闭</button>
        </div>
      </div>
    );
  }

  if (!userDetails) return null;

  const activityStatus = getActivityStatus(userDetails.stats.daysSinceLastActive);

  return (
    <div className="user-details-modal">
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-content user-details-content">
        <div className="modal-header">
          <h2>用户详情</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="user-details-body">
          {/* 基本信息 */}
          <div className="user-basic-info">
            <div className="user-avatar-large">
              {userDetails.email[0].toUpperCase()}
            </div>
            <div className="user-info-main">
              <h3>{userDetails.email}</h3>
              <div className="user-badges">
                <span className="user-type-badge">{formatUserType(userDetails.userType)}</span>
                <span 
                  className="activity-badge" 
                  style={{ backgroundColor: activityStatus.color }}
                >
                  {activityStatus.status}
                </span>
              </div>
              <div className="user-meta-info">
                <div className="meta-item">
                  <span className="meta-label">用户ID:</span>
                  <span className="meta-value">{userDetails.id}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">注册时间:</span>
                  <span className="meta-value">{formatDate(userDetails.registeredTime)}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">最后活跃:</span>
                  <span className="meta-value">{formatDate(userDetails.lastActiveTime)}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">使用天数:</span>
                  <span className="meta-value">{userDetails.stats.daysSinceRegistration} 天</span>
                </div>
              </div>
            </div>
          </div>

          {/* 使用统计 */}
          <div className="usage-stats-section">
            <h4>使用统计</h4>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">🤖</div>
                <div className="stat-info">
                  <div className="stat-value">{userDetails.stats.botCount}</div>
                  <div className="stat-label">Bot数量</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💬</div>
                <div className="stat-info">
                  <div className="stat-value">{userDetails.stats.messageCount}</div>
                  <div className="stat-label">消息数量</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">💾</div>
                <div className="stat-info">
                  <div className="stat-value">{userDetails.stats.storageUsed}</div>
                  <div className="stat-label">存储(MB)</div>
                </div>
              </div>
            </div>

            {/* 使用情况图表 */}
            <div className="usage-chart">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={getUsageData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#1890ff" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 企业信息（如果是企业用户） */}
          {userDetails.userType === 'enterprise' && enterpriseStats && (
            <div className="enterprise-info-section">
              <h4>企业信息 - {userDetails.domain}</h4>
              <div className="enterprise-stats">
                <div className="enterprise-overview">
                  <div className="overview-item">
                    <span className="overview-label">总成员:</span>
                    <span className="overview-value">{enterpriseStats.totalMembers}</span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">活跃成员:</span>
                    <span className="overview-value">{enterpriseStats.activeMembers}</span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">活跃率:</span>
                    <span className="overview-value">{enterpriseStats.activityRate}%</span>
                  </div>
                </div>
                
                <div className="enterprise-totals">
                  <div className="total-item">
                    <span className="total-label">企业总Bot:</span>
                    <span className="total-value">{enterpriseStats.totalBots}</span>
                  </div>
                  <div className="total-item">
                    <span className="total-label">企业总消息:</span>
                    <span className="total-value">{enterpriseStats.totalMessages}</span>
                  </div>
                  <div className="total-item">
                    <span className="total-label">企业总存储:</span>
                    <span className="total-value">{enterpriseStats.totalStorage}MB</span>
                  </div>
                </div>
              </div>

              {/* 企业重度用户 */}
              {enterpriseStats.heavyUsers && enterpriseStats.heavyUsers.length > 0 && (
                <div className="heavy-users">
                  <h5>企业重度用户 TOP3</h5>
                  <div className="heavy-user-list">
                    {enterpriseStats.heavyUsers.map((heavyUser, index) => (
                      <div key={heavyUser.id} className="heavy-user-item">
                        <div className="rank">#{index + 1}</div>
                        <div className="heavy-user-info">
                          <div className="heavy-user-email">{heavyUser.email}</div>
                          <div className="heavy-user-stats">
                            Bot: {heavyUser.botCount || 0} | 消息: {heavyUser.messageCount || 0}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 同事信息（如果是企业用户且有同事） */}
          {userDetails.colleagues && userDetails.colleagues.length > 0 && (
            <div className="colleagues-section">
              <h4>同企业用户</h4>
              <div className="colleagues-list">
                {userDetails.colleagues.map(colleague => (
                  <div key={colleague.id} className="colleague-item">
                    <div className="colleague-avatar">
                      {colleague.email.split('@')[0][0].toUpperCase()}
                    </div>
                    <div className="colleague-info">
                      <div className="colleague-email">{colleague.email}</div>
                      <div className="colleague-stats">
                        Bot: {colleague.botCount || 0} | 消息: {colleague.messageCount || 0}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserDetails;