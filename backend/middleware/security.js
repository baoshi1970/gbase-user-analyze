const rateLimit = require('express-rate-limit');
const helmet = require('helmet');

// API频率限制配置
const createRateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  return rateLimit({
    windowMs, // 时间窗口
    max, // 最大请求数
    message: {
      success: false,
      error: 'Too many requests from this IP, please try again later.',
      retryAfter: Math.ceil(windowMs / 1000)
    },
    standardHeaders: true, // 返回rate limit信息到headers
    legacyHeaders: false,
    // 跳过成功的请求计数（可选）
    skipSuccessfulRequests: false
  });
};

// 不同类型API的频率限制
const rateLimits = {
  // 一般API请求 - 每15分钟500次 (增加限制以支持前端并发请求)
  general: createRateLimit(15 * 60 * 1000, 500),
  
  // 登录API - 每15分钟10次尝试 (适度放宽)
  auth: createRateLimit(15 * 60 * 1000, 10),
  
  // 搜索API - 每分钟50次 (增加搜索限制)
  search: createRateLimit(60 * 1000, 50),
  
  // 严格限制 - 每小时30次 (用于敏感操作)
  strict: createRateLimit(60 * 60 * 1000, 30)
};

// Helmet安全配置
const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
      fontSrc: ["'self'", "https://fonts.gstatic.com"],
      imgSrc: ["'self'", "data:", "https:"],
      scriptSrc: ["'self'"],
      connectSrc: ["'self'"],
    },
  },
  crossOriginEmbedderPolicy: false, // 兼容性设置
  crossOriginResourcePolicy: { policy: "cross-origin" }
});

// 输入验证中间件
const validateInput = {
  // 验证搜索查询
  searchQuery: (req, res, next) => {
    const { query } = req.query;
    
    if (query && typeof query === 'string') {
      // 移除潜在的危险字符
      req.query.query = query.replace(/[<>\"'%;()&+]/g, '');
      
      // 限制查询长度
      if (req.query.query.length > 100) {
        return res.status(400).json({
          success: false,
          error: 'Search query too long. Maximum 100 characters allowed.'
        });
      }
    }
    
    next();
  },

  // 验证产品ID
  productId: (req, res, next) => {
    const { product } = req.query;
    
    if (product) {
      // 验证产品ID格式
      const validProductIds = ['gbase', 'gbase-support', 'felo-subtitles', 'gbase-gtm'];
      if (!validProductIds.includes(product)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid product ID.'
        });
      }
    }
    
    next();
  },

  // 验证用户ID
  userId: (req, res, next) => {
    const { userId } = req.params;
    
    if (userId && !/^\d+$/.test(userId)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid user ID format.'
      });
    }
    
    next();
  }
};

// 记录可疑活动的中间件
const logSuspiciousActivity = (req, res, next) => {
  const suspiciousPatterns = [
    /\.(php|asp|jsp|cgi)$/i,
    /\/(admin|wp-admin|phpmyadmin)/i,
    /(union|select|insert|delete|update|drop|create|alter)/i,
    /<script|javascript:/i
  ];

  const url = req.originalUrl;
  const userAgent = req.get('User-Agent') || '';
  
  const isSuspicious = suspiciousPatterns.some(pattern => 
    pattern.test(url) || pattern.test(userAgent)
  );

  if (isSuspicious) {
    console.warn(`🚨 Suspicious activity detected:`, {
      ip: req.ip,
      url: url,
      userAgent: userAgent,
      timestamp: new Date().toISOString()
    });
  }

  next();
};

module.exports = {
  rateLimits,
  helmetConfig,
  validateInput,
  logSuspiciousActivity
};