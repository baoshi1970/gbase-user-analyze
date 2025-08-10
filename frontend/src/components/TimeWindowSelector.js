import React, { useState } from 'react';

const TIME_WINDOWS = [
  { 
    id: 'today', 
    label: '今日', 
    description: '今天的数据',
    icon: '📅'
  },
  { 
    id: 'yesterday', 
    label: '昨日', 
    description: '昨天的数据',
    icon: '📆'
  },
  { 
    id: 'last7days', 
    label: '最近7天', 
    description: '过去7天的数据',
    icon: '📊'
  },
  { 
    id: 'last30days', 
    label: '最近30天', 
    description: '过去30天的数据',
    icon: '📈'
  },
  { 
    id: 'last90days', 
    label: '最近90天', 
    description: '过去3个月的数据',
    icon: '📉'
  },
  { 
    id: 'thisMonth', 
    label: '本月', 
    description: '当前月份的数据',
    icon: '🗓️'
  },
  { 
    id: 'lastMonth', 
    label: '上月', 
    description: '上个月的数据',
    icon: '📋'
  },
  { 
    id: 'thisYear', 
    label: '本年', 
    description: '当前年份的数据',
    icon: '📚'
  },
  { 
    id: 'custom', 
    label: '自定义', 
    description: '选择自定义时间范围',
    icon: '⚙️'
  }
];

function TimeWindowSelector({ selectedTimeWindow, onTimeWindowChange, showCustom = true }) {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');

  const handleTimeWindowChange = (windowId) => {
    if (windowId === 'custom') {
      setShowCustomModal(true);
      return;
    }
    onTimeWindowChange(windowId);
  };

  const handleCustomDateSubmit = () => {
    if (!customStartDate || !customEndDate) {
      alert('请选择开始和结束日期');
      return;
    }
    
    if (new Date(customStartDate) > new Date(customEndDate)) {
      alert('开始日期不能晚于结束日期');
      return;
    }

    onTimeWindowChange('custom', {
      startDate: customStartDate,
      endDate: customEndDate,
      label: `${customStartDate} 至 ${customEndDate}`
    });
    setShowCustomModal(false);
  };

  const handleCustomDateCancel = () => {
    setShowCustomModal(false);
    setCustomStartDate('');
    setCustomEndDate('');
  };

  const getDisplayLabel = () => {
    if (selectedTimeWindow?.id === 'custom' && selectedTimeWindow?.customData) {
      return selectedTimeWindow.customData.label;
    }
    const window = TIME_WINDOWS.find(w => w.id === selectedTimeWindow?.id || w.id === selectedTimeWindow);
    return window ? `${window.icon} ${window.label}` : '📅 最近7天';
  };

  const availableWindows = showCustom ? TIME_WINDOWS : TIME_WINDOWS.filter(w => w.id !== 'custom');

  return (
    <div className="time-window-selector">
      <label className="time-window-label">时间窗口：</label>
      
      {/* 下拉选择器 */}
      <div className="time-window-dropdown">
        <select 
          className="time-window-select"
          value={selectedTimeWindow?.id || selectedTimeWindow || 'last7days'}
          onChange={(e) => handleTimeWindowChange(e.target.value)}
        >
          {availableWindows.map(window => (
            <option key={window.id} value={window.id}>
              {window.icon} {window.label}
            </option>
          ))}
        </select>
        
        <div className="time-window-info">
          <span className="current-window">{getDisplayLabel()}</span>
          {selectedTimeWindow?.id !== 'custom' && (
            <span className="window-description">
              {TIME_WINDOWS.find(w => w.id === (selectedTimeWindow?.id || selectedTimeWindow))?.description}
            </span>
          )}
        </div>
      </div>

      {/* 快捷按钮 */}
      <div className="time-window-buttons">
        {availableWindows.slice(0, 4).map(window => (
          <button
            key={window.id}
            className={`time-window-button ${
              (selectedTimeWindow?.id || selectedTimeWindow) === window.id ? 'active' : ''
            }`}
            onClick={() => handleTimeWindowChange(window.id)}
            title={window.description}
          >
            <span className="button-icon">{window.icon}</span>
            <span className="button-label">{window.label}</span>
          </button>
        ))}
      </div>

      {/* 自定义日期弹窗 */}
      {showCustomModal && (
        <div className="custom-date-modal">
          <div className="modal-backdrop" onClick={handleCustomDateCancel}></div>
          <div className="modal-content">
            <h3>选择自定义时间范围</h3>
            <div className="date-inputs">
              <div className="date-input-group">
                <label>开始日期：</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
              <div className="date-input-group">
                <label>结束日期：</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  max={new Date().toISOString().split('T')[0]}
                  min={customStartDate}
                />
              </div>
            </div>
            <div className="modal-actions">
              <button className="btn-cancel" onClick={handleCustomDateCancel}>
                取消
              </button>
              <button className="btn-confirm" onClick={handleCustomDateSubmit}>
                确定
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TimeWindowSelector;