const mongoose = require('mongoose');

// 用户数据Schema
const userSchema = new mongoose.Schema({
  // 基础信息
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    index: true
  },
  productId: {
    type: String,
    required: true,
    index: true
  },
  
  // 时间字段
  registeredTime: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  lastActiveTime: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  
  // 通用使用指标
  botCount: {
    type: Number,
    default: 0,
    min: 0
  },
  messageCount: {
    type: Number,
    default: 0,
    min: 0
  },
  storageUsed: {
    type: Number,
    default: 0,
    min: 0 // MB
  },
  
  // GBase Support 特定字段
  ticketCount: {
    type: Number,
    default: 0,
    min: 0
  },
  responseTime: {
    type: Number,
    default: 0,
    min: 0 // 小时
  },
  satisfactionScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  
  // Felo Subtitles 特定字段
  subtitleCount: {
    type: Number,
    default: 0,
    min: 0
  },
  translationCount: {
    type: Number,
    default: 0,
    min: 0
  },
  exportCount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // GBase GTM 特定字段
  campaignCount: {
    type: Number,
    default: 0,
    min: 0
  },
  leadCount: {
    type: Number,
    default: 0,
    min: 0
  },
  conversionRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100 // 百分比
  },
  roi: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // 元数据
  userType: {
    type: String,
    enum: ['personal', 'enterprise', 'education', 'government', 'other'],
    default: 'other',
    index: true
  },
  enterpriseDomain: {
    type: String,
    trim: true,
    lowercase: true,
    index: true
  },
  
  // 系统字段
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  
  // 审计字段
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  collection: 'users'
});

// 复合索引
userSchema.index({ email: 1, productId: 1 }, { unique: true });
userSchema.index({ productId: 1, userType: 1 });
userSchema.index({ productId: 1, lastActiveTime: -1 });
userSchema.index({ enterpriseDomain: 1, productId: 1 });
userSchema.index({ registeredTime: -1, productId: 1 });

// 中间件：更新updatedAt字段
userSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// 虚拟字段：用户类型分类
userSchema.virtual('userTypeClassification').get(function() {
  if (this.email.includes('@gmail.com') || this.email.includes('@yahoo.com') || this.email.includes('@hotmail.com')) {
    return 'personal';
  } else if (this.email.includes('.edu')) {
    return 'education';
  } else if (this.email.includes('.gov')) {
    return 'government';
  } else if (this.email.includes('@')) {
    return 'enterprise';
  }
  return 'other';
});

// 虚拟字段：是否重度用户
userSchema.virtual('isHeavyUser').get(function() {
  const totalUsage = this.botCount + (this.messageCount / 100) + (this.storageUsed / 1000);
  return totalUsage > 10; // 根据业务逻辑调整阈值
});

// 虚拟字段：活跃度等级
userSchema.virtual('activityLevel').get(function() {
  const daysSinceActive = Math.floor((Date.now() - this.lastActiveTime.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysSinceActive <= 1) return 'very_active';
  if (daysSinceActive <= 7) return 'active';
  if (daysSinceActive <= 30) return 'moderate';
  if (daysSinceActive <= 90) return 'inactive';
  return 'dormant';
});

// 静态方法：获取用户统计信息
userSchema.statics.getUserStats = async function(productId = null) {
  const match = productId ? { productId, isActive: true } : { isActive: true };
  
  const stats = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalUsers: { $sum: 1 },
        totalBots: { $sum: '$botCount' },
        totalMessages: { $sum: '$messageCount' },
        totalStorage: { $sum: '$storageUsed' },
        avgBots: { $avg: '$botCount' },
        avgMessages: { $avg: '$messageCount' },
        avgStorage: { $avg: '$storageUsed' }
      }
    }
  ]);
  
  return stats[0] || {
    totalUsers: 0,
    totalBots: 0,
    totalMessages: 0,
    totalStorage: 0,
    avgBots: 0,
    avgMessages: 0,
    avgStorage: 0
  };
};

// 静态方法：按类型获取用户分布
userSchema.statics.getUserTypeDistribution = async function(productId = null) {
  const match = productId ? { productId, isActive: true } : { isActive: true };
  
  const distribution = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$userType',
        count: { $sum: 1 },
        avgBots: { $avg: '$botCount' },
        avgMessages: { $avg: '$messageCount' },
        avgStorage: { $avg: '$storageUsed' }
      }
    },
    { $sort: { count: -1 } }
  ]);
  
  return distribution;
};

// 实例方法：更新最后活跃时间
userSchema.methods.updateLastActive = function() {
  this.lastActiveTime = new Date();
  return this.save();
};

// 实例方法：获取企业域名
userSchema.methods.getEnterpriseDomain = function() {
  if (this.enterpriseDomain) {
    return this.enterpriseDomain;
  }
  
  const emailParts = this.email.split('@');
  if (emailParts.length === 2) {
    const domain = emailParts[1].toLowerCase();
    
    // 排除个人邮箱域名
    const personalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', '163.com', 'qq.com'];
    if (!personalDomains.includes(domain)) {
      return domain;
    }
  }
  
  return null;
};

const User = mongoose.model('User', userSchema);

module.exports = User;