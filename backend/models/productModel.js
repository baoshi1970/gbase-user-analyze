// 产品配置模型
const products = {
  'gbase': {
    id: 'gbase',
    name: 'GBase',
    displayName: 'GBase',
    description: '主力产品',
    color: '#1890ff',
    category: 'core',
    features: ['bot', 'message', 'storage'],
    metrics: {
      primaryMetrics: ['totalUsers', 'activeUsers', 'botCount'],
      secondaryMetrics: ['messageCount', 'storageUsed', 'retention']
    }
  },
  'gbase-support': {
    id: 'gbase-support',
    name: 'GBaseSupport',
    displayName: 'GBase Support',
    description: '客服支持产品',
    color: '#52c41a',
    category: 'support',
    features: ['ticket', 'response', 'satisfaction'],
    metrics: {
      primaryMetrics: ['totalUsers', 'activeUsers', 'ticketCount'],
      secondaryMetrics: ['responseTime', 'satisfactionScore', 'resolution']
    }
  },
  'felo-subtitles': {
    id: 'felo-subtitles',
    name: 'FeloSubtitles',
    displayName: 'Felo Subtitles',
    description: '字幕生成产品',
    color: '#722ed1',
    category: 'media',
    features: ['subtitle', 'translation', 'export'],
    metrics: {
      primaryMetrics: ['totalUsers', 'activeUsers', 'subtitleCount'],
      secondaryMetrics: ['translationCount', 'exportCount', 'usage']
    }
  },
  'gbase-gtm': {
    id: 'gbase-gtm',
    name: 'GBaseGTM',
    displayName: 'GBase GTM',
    description: 'Go-to-Market产品',
    color: '#fa541c',
    category: 'marketing',
    features: ['campaign', 'lead', 'conversion'],
    metrics: {
      primaryMetrics: ['totalUsers', 'activeUsers', 'campaignCount'],
      secondaryMetrics: ['leadCount', 'conversionRate', 'roi']
    }
  }
};

// 获取所有产品列表
function getAllProducts() {
  return Object.values(products);
}

// 根据ID获取产品信息
function getProductById(productId) {
  return products[productId] || null;
}

// 验证产品ID是否有效
function isValidProductId(productId) {
  return productId in products;
}

// 获取产品分类
function getProductsByCategory(category) {
  return Object.values(products).filter(product => product.category === category);
}

// 获取所有产品类别
function getAllCategories() {
  const categories = [...new Set(Object.values(products).map(p => p.category))];
  return categories.map(cat => ({
    id: cat,
    name: getCategoryDisplayName(cat),
    products: getProductsByCategory(cat)
  }));
}

function getCategoryDisplayName(category) {
  const categoryNames = {
    'core': '核心产品',
    'support': '支持服务',
    'media': '媒体工具',
    'marketing': '营销工具'
  };
  return categoryNames[category] || category;
}

module.exports = {
  products,
  getAllProducts,
  getProductById,
  isValidProductId,
  getProductsByCategory,
  getAllCategories,
  getCategoryDisplayName
};