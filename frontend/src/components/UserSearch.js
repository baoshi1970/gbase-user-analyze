import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

function UserSearch({ selectedProduct, onUserSelect }) {
  const [searchType, setSearchType] = useState('individual'); // 'individual' or 'enterprise'
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [enterprises, setEnterprises] = useState([]);
  const [selectedEnterprise, setSelectedEnterprise] = useState('');
  const [enterpriseMembers, setEnterpriseMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (searchType === 'enterprise') {
      fetchEnterprises();
    }
  }, [searchType, selectedProduct]);

  useEffect(() => {
    if (selectedEnterprise) {
      fetchEnterpriseMembers();
    }
  }, [selectedEnterprise, selectedProduct]);

  const fetchEnterprises = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      if (selectedProduct) {
        queryParams.append('product', selectedProduct);
      }
      
      const response = await axios.get(`${API_BASE_URL}/enterprises?${queryParams.toString()}`);
      setEnterprises(response.data.data);
    } catch (err) {
      setError('获取企业列表失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnterpriseMembers = async () => {
    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      queryParams.append('enterprise', selectedEnterprise);
      if (selectedProduct) {
        queryParams.append('product', selectedProduct);
      }
      
      const response = await axios.get(`${API_BASE_URL}/enterprise-members?${queryParams.toString()}`);
      setEnterpriseMembers(response.data.data);
    } catch (err) {
      setError('获取企业成员失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleIndividualSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setLoading(true);
      const queryParams = new URLSearchParams();
      queryParams.append('query', query);
      if (selectedProduct) {
        queryParams.append('product', selectedProduct);
      }
      
      const response = await axios.get(`${API_BASE_URL}/search-users?${queryParams.toString()}`);
      setSearchResults(response.data.data);
    } catch (err) {
      setError('搜索用户失败: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    // 防抖搜索
    clearTimeout(window.searchTimeout);
    window.searchTimeout = setTimeout(() => {
      handleIndividualSearch(value);
    }, 300);
  };

  const handleUserClick = (user) => {
    onUserSelect(user);
  };

  const formatUserType = (email) => {
    if (email.includes('@gmail.com') || email.includes('@qq.com') || email.includes('@163.com')) {
      return '个人用户';
    } else if (email.includes('.edu')) {
      return '教育用户';
    } else if (email.includes('.gov')) {
      return '政府用户';
    } else if (email.includes('.org')) {
      return '非营利组织';
    } else {
      return '企业用户';
    }
  };

  const getEnterpriseDomain = (email) => {
    return email.split('@')[1];
  };

  return (
    <div className="user-search">
      <div className="search-header">
        <h3>用户详情查询</h3>
        <div className="search-type-selector">
          <label>
            <input
              type="radio"
              name="searchType"
              value="individual"
              checked={searchType === 'individual'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            个人用户检索
          </label>
          <label>
            <input
              type="radio"
              name="searchType"
              value="enterprise"
              checked={searchType === 'enterprise'}
              onChange={(e) => setSearchType(e.target.value)}
            />
            企业成员查询
          </label>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* 个人用户检索 */}
      {searchType === 'individual' && (
        <div className="individual-search">
          <div className="search-input-group">
            <input
              type="text"
              placeholder="输入邮箱地址或用户ID搜索..."
              value={searchQuery}
              onChange={handleSearchInputChange}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          
          {loading && <div className="loading">搜索中...</div>}
          
          {searchResults.length > 0 && (
            <div className="search-results">
              <h4>搜索结果 ({searchResults.length})</h4>
              <div className="user-list">
                {searchResults.map(user => (
                  <div
                    key={user.id}
                    className="user-item"
                    onClick={() => handleUserClick(user)}
                  >
                    <div className="user-avatar">
                      {user.email[0].toUpperCase()}
                    </div>
                    <div className="user-info">
                      <div className="user-email">{user.email}</div>
                      <div className="user-meta">
                        <span className="user-type">{formatUserType(user.email)}</span>
                        <span className="user-id">ID: {user.id}</span>
                      </div>
                    </div>
                    <div className="user-stats">
                      <div className="stat">
                        <span className="stat-value">{user.botCount || 0}</span>
                        <span className="stat-label">Bot</span>
                      </div>
                      <div className="stat">
                        <span className="stat-value">{user.messageCount || 0}</span>
                        <span className="stat-label">消息</span>
                      </div>
                    </div>
                    <div className="click-indicator">👆</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {searchQuery && !loading && searchResults.length === 0 && (
            <div className="no-results">未找到匹配的用户</div>
          )}
        </div>
      )}

      {/* 企业成员查询 */}
      {searchType === 'enterprise' && (
        <div className="enterprise-search">
          <div className="enterprise-selector">
            <label>选择企业:</label>
            <select
              value={selectedEnterprise}
              onChange={(e) => setSelectedEnterprise(e.target.value)}
              className="enterprise-select"
            >
              <option value="">请选择企业...</option>
              {enterprises.map(enterprise => (
                <option key={enterprise.domain} value={enterprise.domain}>
                  {enterprise.domain} ({enterprise.userCount} 用户)
                </option>
              ))}
            </select>
          </div>

          {loading && <div className="loading">加载中...</div>}

          {selectedEnterprise && enterpriseMembers.length > 0 && (
            <div className="enterprise-members">
              <h4>
                {selectedEnterprise} 的成员 ({enterpriseMembers.length})
                <span className="enterprise-stats">
                  总Bot: {enterpriseMembers.reduce((sum, user) => sum + (user.botCount || 0), 0)} | 
                  总消息: {enterpriseMembers.reduce((sum, user) => sum + (user.messageCount || 0), 0)}
                </span>
              </h4>
              <div className="user-list">
                {enterpriseMembers.map(user => (
                  <div
                    key={user.id}
                    className="user-item enterprise-member"
                    onClick={() => handleUserClick(user)}
                  >
                    <div className="user-avatar">
                      {user.email.split('@')[0][0].toUpperCase()}
                    </div>
                    <div className="user-info">
                      <div className="user-email">{user.email}</div>
                      <div className="user-meta">
                        <span className="user-id">ID: {user.id}</span>
                        <span className="user-register">注册: {user.registeredTime}</span>
                      </div>
                    </div>
                    <div className="user-stats">
                      <div className="stat">
                        <span className="stat-value">{user.botCount || 0}</span>
                        <span className="stat-label">Bot</span>
                      </div>
                      <div className="stat">
                        <span className="stat-value">{user.messageCount || 0}</span>
                        <span className="stat-label">消息</span>
                      </div>
                      <div className="stat">
                        <span className="stat-value">{user.storageUsed || 0}MB</span>
                        <span className="stat-label">存储</span>
                      </div>
                    </div>
                    <div className="click-indicator">👆</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedEnterprise && !loading && enterpriseMembers.length === 0 && (
            <div className="no-results">该企业暂无成员数据</div>
          )}
        </div>
      )}
    </div>
  );
}

export default UserSearch;