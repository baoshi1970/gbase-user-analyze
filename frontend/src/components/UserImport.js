import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://localhost:3001/api';

function UserImport() {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [csvData, setCsvData] = useState([]);
  const [previewData, setPreviewData] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('gbase-support');
  const [products] = useState([
    { id: 'gbase', name: 'GBase', description: '主力产品 - Bot和消息分析' },
    { id: 'gbase-support', name: 'GBase Support', description: '客服支持 - 工单和响应时间分析' },
    { id: 'felo-subtitles', name: 'Felo Subtitles', description: '字幕生成 - 字幕和翻译分析' },
    { id: 'gbase-gtm', name: 'GBase GTM', description: 'Go-to-Market - 营销活动和转化分析' }
  ]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (selectedFile) => {
    if (!selectedFile) return;

    // 验证文件类型
    const validTypes = ['text/csv', 'application/vnd.ms-excel', 'text/plain'];
    const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
    
    if (!validTypes.includes(selectedFile.type) && fileExtension !== 'csv') {
      setError('请选择CSV文件');
      return;
    }

    setFile(selectedFile);
    setError('');
    setResult(null);
    
    // 读取并预览文件
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const csv = e.target.result;
        const lines = csv.split('\n').filter(line => line.trim());
        
        if (lines.length < 2) {
          setError('CSV文件至少需要包含标题行和一行数据');
          return;
        }

        // 解析CSV
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        const data = lines.slice(1).map((line, index) => {
          const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
          const row = {};
          headers.forEach((header, i) => {
            row[header] = values[i] || '';
          });
          row.rowIndex = index + 2; // +2 because index starts from 0 and we skip header
          return row;
        });

        setCsvData(data);
        setPreviewData(data.slice(0, 5)); // 只预览前5行
      } catch (err) {
        setError('解析CSV文件失败: ' + err.message);
      }
    };
    reader.readAsText(selectedFile);
  };

  const handleImport = async () => {
    if (!csvData || csvData.length === 0) {
      setError('没有数据可导入');
      return;
    }

    setImporting(true);
    setError('');

    try {
      // 将CSV数据转换为API所需的格式
      const users = csvData.map(row => ({
        user_id: row.user_id || row.id || '',
        name: row.name || row.username || '',
        email: row.email || '',
        created_at: row.created_at || row.created || row.register_time || '',
        last_login: row.last_login || row.last_active || row.last_login_time || ''
      }));

      const response = await axios.post(`${API_BASE_URL}/users/import`, {
        users: users,
        productId: selectedProduct
      });

      if (response.data.success) {
        setResult(response.data);
        setFile(null);
        setCsvData([]);
        setPreviewData([]);
      } else {
        setError(response.data.error || '导入失败');
      }
    } catch (err) {
      console.error('Import error:', err);
      if (err.response?.data?.invalidUsers) {
        setError(`数据验证失败: ${err.response.data.message}`);
        setResult({ validationErrors: err.response.data.invalidUsers });
      } else {
        setError(err.response?.data?.error || '导入失败，请稍后重试');
      }
    } finally {
      setImporting(false);
    }
  };

  const downloadTemplate = () => {
    const csvContent = 'user_id,name,email,created_at,last_login\n' +
                      '1001,张三,zhangsan@example.com,2024-01-15,2024-08-10\n' +
                      '1002,李四,lisi@company.com,2024-02-20,2024-08-09\n' +
                      '1003,王五,wangwu@gmail.com,2024-03-10,2024-08-08';
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'user_import_template.csv';
    link.click();
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ color: '#333', marginBottom: '0.5rem' }}>用户日志导入</h2>
        <p style={{ color: '#666', margin: 0 }}>
          批量导入用户注册和登录信息，支持CSV格式文件
        </p>
      </div>

      {/* 产品选择 */}
      <div style={{ marginBottom: '2rem', padding: '1rem', backgroundColor: '#e3f2fd', borderRadius: '8px', border: '1px solid #bbdefb' }}>
        <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>🎯 选择目标产品</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
          {products.map(product => (
            <label
              key={product.id}
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                padding: '0.75rem',
                borderRadius: '6px',
                backgroundColor: selectedProduct === product.id ? '#1976d2' : 'white',
                color: selectedProduct === product.id ? 'white' : '#333',
                border: '2px solid',
                borderColor: selectedProduct === product.id ? '#1976d2' : '#ddd',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <input
                type="radio"
                name="product"
                value={product.id}
                checked={selectedProduct === product.id}
                onChange={(e) => setSelectedProduct(e.target.value)}
                style={{ marginRight: '0.5rem', marginTop: '0.25rem' }}
              />
              <div>
                <div style={{ fontWeight: 'bold', marginBottom: '0.25rem' }}>
                  {product.name}
                </div>
                <div style={{ 
                  fontSize: '0.85rem', 
                  opacity: selectedProduct === product.id ? 0.9 : 0.7 
                }}>
                  {product.description}
                </div>
              </div>
            </label>
          ))}
        </div>
        <div style={{ marginTop: '1rem', padding: '0.75rem', backgroundColor: '#fff3cd', borderRadius: '4px', fontSize: '0.9rem' }}>
          <strong>💡 提示:</strong> 导入的用户数据将标记为所选产品，影响数据分析和统计结果
        </div>
      </div>

      {/* 模板下载 */}
      <div style={{ marginBottom: '2rem', padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
        <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>📥 CSV格式要求</h4>
        <div style={{ marginBottom: '1rem' }}>
          <strong>必需字段：</strong>
          <span style={{ marginLeft: '0.5rem', fontFamily: 'monospace', backgroundColor: '#e9ecef', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
            user_id, name, email, created_at, last_login
          </span>
        </div>
        <div style={{ marginBottom: '1rem', color: '#666', fontSize: '0.9rem' }}>
          <strong>支持的字段名称：</strong><br/>
          • user_id / id<br/>
          • name / username<br/>
          • email<br/>
          • created_at / created / register_time<br/>
          • last_login / last_active / last_login_time
        </div>
        <button
          onClick={downloadTemplate}
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          📄 下载模板文件
        </button>
      </div>

      {/* 文件上传区域 */}
      <div
        style={{
          border: dragActive ? '2px dashed #007bff' : '2px dashed #ccc',
          borderRadius: '8px',
          padding: '2rem',
          textAlign: 'center',
          backgroundColor: dragActive ? '#f8f9ff' : '#fafafa',
          marginBottom: '2rem',
          cursor: 'pointer'
        }}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => document.getElementById('file-input').click()}
      >
        <input
          id="file-input"
          type="file"
          accept=".csv,.txt"
          onChange={(e) => handleFileSelect(e.target.files[0])}
          style={{ display: 'none' }}
        />
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📁</div>
        <h3 style={{ margin: '0 0 1rem 0', color: '#333' }}>
          {file ? `已选择: ${file.name}` : '选择CSV文件或拖拽到此处'}
        </h3>
        <p style={{ margin: 0, color: '#666' }}>
          支持CSV格式，最大文件大小: 10MB
        </p>
      </div>

      {/* 数据预览 */}
      {previewData.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ color: '#333', marginBottom: '1rem' }}>📊 数据预览 (前5行)</h4>
          <div style={{ overflowX: 'auto', border: '1px solid #ddd', borderRadius: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8f9fa' }}>
                  <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>行号</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>user_id</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>name</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>email</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>created_at</th>
                  <th style={{ padding: '0.75rem', border: '1px solid #ddd', textAlign: 'left' }}>last_login</th>
                </tr>
              </thead>
              <tbody>
                {previewData.map((row, index) => (
                  <tr key={index}>
                    <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{row.rowIndex}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{row.user_id || row.id || ''}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{row.name || row.username || ''}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{row.email || ''}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{row.created_at || row.created || row.register_time || ''}</td>
                    <td style={{ padding: '0.5rem', border: '1px solid #ddd' }}>{row.last_login || row.last_active || row.last_login_time || ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p style={{ marginTop: '1rem', color: '#666', fontSize: '0.9rem' }}>
            共 {csvData.length} 行数据待导入
          </p>
        </div>
      )}

      {/* 导入按钮 */}
      {csvData.length > 0 && (
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <button
            onClick={handleImport}
            disabled={importing}
            style={{
              padding: '0.75rem 2rem',
              fontSize: '1.1rem',
              backgroundColor: importing ? '#ccc' : '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: importing ? 'not-allowed' : 'pointer'
            }}
          >
            {importing ? '⏳ 导入中...' : `🚀 导入 ${csvData.length} 条数据`}
          </button>
        </div>
      )}

      {/* 错误信息 */}
      {error && (
        <div style={{
          backgroundColor: '#fee',
          color: '#c33',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          border: '1px solid #fcc'
        }}>
          <strong>❌ 错误:</strong> {error}
        </div>
      )}

      {/* 导入结果 */}
      {result && (
        <div style={{
          backgroundColor: result.validationErrors ? '#fff3cd' : '#d4edda',
          color: result.validationErrors ? '#856404' : '#155724',
          padding: '1rem',
          borderRadius: '8px',
          border: result.validationErrors ? '1px solid #ffeaa7' : '1px solid #c3e6cb'
        }}>
          {result.validationErrors ? (
            <div>
              <h4 style={{ margin: '0 0 1rem 0' }}>⚠️ 数据验证失败</h4>
              {result.validationErrors.slice(0, 5).map((error, index) => (
                <div key={index} style={{ marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                  第 {error.row} 行: {error.missingFields ? 
                    `缺少字段 ${error.missingFields.join(', ')}` : 
                    error.error
                  }
                </div>
              ))}
              {result.validationErrors.length > 5 && (
                <p style={{ fontSize: '0.9rem', fontStyle: 'italic' }}>
                  还有 {result.validationErrors.length - 5} 个错误...
                </p>
              )}
            </div>
          ) : (
            <div>
              <h4 style={{ margin: '0 0 1rem 0' }}>✅ 导入成功!</h4>
              <div style={{ fontSize: '0.9rem' }}>
                <p style={{ margin: '0.25rem 0' }}>📊 总共处理: {result.data.total} 条</p>
                <p style={{ margin: '0.25rem 0' }}>🆕 新增用户: {result.data.imported} 条</p>
                <p style={{ margin: '0.25rem 0' }}>🔄 更新用户: {result.data.updated} 条</p>
              </div>
              <p style={{ marginTop: '1rem', fontSize: '0.9rem', fontStyle: 'italic' }}>
                {result.message}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default UserImport;