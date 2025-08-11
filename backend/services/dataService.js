const database = require('../config/database');
const User = require('../models/userModel');

class DataService {
  constructor() {
    this.useDatabase = false;
    this.memoryData = this.getInitialData();
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    
    try {
      // 尝试连接数据库
      await database.connect();
      this.useDatabase = true;
      console.log('📊 数据服务：使用MongoDB数据库模式');
      
      // 检查是否需要初始化数据
      const userCount = await User.countDocuments();
      if (userCount === 0) {
        console.log('🔄 数据库为空，导入初始数据...');
        await this.importInitialData();
      }
      
    } catch (error) {
      console.warn('⚠️ MongoDB连接失败，使用内存数据模式');
      console.log('💡 要使用数据库模式，请安装并启动MongoDB服务');
      this.useDatabase = false;
    }
    
    this.initialized = true;
  }

  // 获取初始示例数据
  getInitialData() {
    return [
      // GBase用户
      {
        id: 1,
        email: 'user1@gmail.com',
        productId: 'gbase',
        registeredTime: '2024-01-15',
        lastActiveTime: '2024-08-09',
        botCount: 3,
        messageCount: 1250,
        storageUsed: 150,
        userType: 'personal',
        enterpriseDomain: null,
        isActive: true
      },
      {
        id: 2,
        email: 'student@university.edu',
        productId: 'gbase',
        registeredTime: '2024-02-20',
        lastActiveTime: '2024-08-08',
        botCount: 2,
        messageCount: 890,
        storageUsed: 75,
        userType: 'education',
        enterpriseDomain: 'university.edu',
        isActive: true
      },
      {
        id: 3,
        email: 'admin@company.com',
        productId: 'gbase',
        registeredTime: '2024-03-10',
        lastActiveTime: '2024-08-10',
        botCount: 15,
        messageCount: 5670,
        storageUsed: 2048,
        userType: 'enterprise',
        enterpriseDomain: 'company.com',
        isActive: true
      },
      
      // GBaseSupport用户
      {
        id: 4,
        email: 'support1@company.com',
        productId: 'gbase-support',
        registeredTime: '2024-03-15',
        lastActiveTime: '2024-08-09',
        botCount: 0,
        messageCount: 450,
        storageUsed: 20,
        ticketCount: 45,
        responseTime: 2.5,
        satisfactionScore: 4.2,
        userType: 'enterprise',
        enterpriseDomain: 'company.com',
        isActive: true
      },
      {
        id: 5,
        email: 'admin@company.com', // 同一用户使用多个产品
        productId: 'gbase-support',
        registeredTime: '2024-03-12',
        lastActiveTime: '2024-08-08',
        botCount: 0,
        messageCount: 1200,
        storageUsed: 50,
        ticketCount: 120,
        responseTime: 1.8,
        satisfactionScore: 4.5,
        userType: 'enterprise',
        enterpriseDomain: 'company.com',
        isActive: true
      },
      
      // Felo Subtitles用户
      {
        id: 6,
        email: 'creator@media.com',
        productId: 'felo-subtitles',
        registeredTime: '2024-04-01',
        lastActiveTime: '2024-08-10',
        botCount: 0,
        messageCount: 0,
        storageUsed: 500,
        subtitleCount: 25,
        translationCount: 15,
        exportCount: 40,
        userType: 'enterprise',
        enterpriseDomain: 'media.com',
        isActive: true
      },
      {
        id: 7,
        email: 'user1@gmail.com', // 同一用户使用多个产品
        productId: 'felo-subtitles',
        registeredTime: '2024-04-10',
        lastActiveTime: '2024-08-07',
        botCount: 0,
        messageCount: 0,
        storageUsed: 200,
        subtitleCount: 8,
        translationCount: 5,
        exportCount: 13,
        userType: 'personal',
        enterpriseDomain: null,
        isActive: true
      },
      
      // GBaseGTM用户
      {
        id: 8,
        email: 'marketing@startup.com',
        productId: 'gbase-gtm',
        registeredTime: '2024-05-15',
        lastActiveTime: '2024-08-09',
        botCount: 0,
        messageCount: 300,
        storageUsed: 100,
        campaignCount: 12,
        leadCount: 85,
        conversionRate: 15.2,
        roi: 3.4,
        userType: 'enterprise',
        enterpriseDomain: 'startup.com',
        isActive: true
      },
      {
        id: 9,
        email: 'contact@gov.cn',
        productId: 'gbase-gtm',
        registeredTime: '2024-06-01',
        lastActiveTime: '2024-07-30',
        botCount: 0,
        messageCount: 150,
        storageUsed: 30,
        campaignCount: 3,
        leadCount: 25,
        conversionRate: 8.0,
        roi: 2.1,
        userType: 'government',
        enterpriseDomain: 'gov.cn',
        isActive: true
      }
    ];
  }

  // 导入初始数据到数据库
  async importInitialData() {
    if (!this.useDatabase) return;
    
    const initialData = this.getInitialData();
    
    for (const userData of initialData) {
      try {
        // 移除id字段，让MongoDB生成_id
        const { id, ...userDataWithoutId } = userData;
        userDataWithoutId.registeredTime = new Date(userDataWithoutId.registeredTime);
        userDataWithoutId.lastActiveTime = new Date(userDataWithoutId.lastActiveTime);
        
        await User.create(userDataWithoutId);
      } catch (error) {
        if (error.code !== 11000) { // 忽略重复键错误
          console.error('导入数据失败:', error.message);
        }
      }
    }
    
    console.log('✅ 初始数据导入完成');
  }

  // 获取所有用户数据
  async getAllUsers(productId = null) {
    await this.initialize();
    
    if (this.useDatabase) {
      const query = productId ? { productId, isActive: true } : { isActive: true };
      return await User.find(query).lean();
    } else {
      const filteredData = productId ? 
        this.memoryData.filter(user => user.productId === productId && user.isActive) :
        this.memoryData.filter(user => user.isActive);
      return filteredData;
    }
  }

  // 创建新用户
  async createUser(userData) {
    await this.initialize();
    
    if (this.useDatabase) {
      return await User.create(userData);
    } else {
      // 内存模式
      const newUser = {
        ...userData,
        id: this.memoryData.length + 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.memoryData.push(newUser);
      return newUser;
    }
  }

  // 根据ID获取用户
  async getUserById(userId, productId = null) {
    await this.initialize();
    
    if (this.useDatabase) {
      const query = { _id: userId, isActive: true };
      if (productId) query.productId = productId;
      return await User.findOne(query).lean();
    } else {
      const user = this.memoryData.find(u => 
        u.id.toString() === userId.toString() && 
        u.isActive &&
        (productId ? u.productId === productId : true)
      );
      return user || null;
    }
  }

  // 搜索用户
  async searchUsers(query, productId = null) {
    await this.initialize();
    
    const searchRegex = new RegExp(query, 'i');
    
    if (this.useDatabase) {
      const mongoQuery = {
        $and: [
          { isActive: true },
          {
            $or: [
              { email: { $regex: searchRegex } },
              { enterpriseDomain: { $regex: searchRegex } }
            ]
          }
        ]
      };
      
      if (productId) {
        mongoQuery.$and.push({ productId });
      }
      
      return await User.find(mongoQuery).lean();
    } else {
      return this.memoryData.filter(user => 
        user.isActive &&
        (user.email.toLowerCase().includes(query.toLowerCase()) ||
         (user.enterpriseDomain && user.enterpriseDomain.toLowerCase().includes(query.toLowerCase()))) &&
        (productId ? user.productId === productId : true)
      );
    }
  }

  // 获取企业列表
  async getEnterprises(productId = null) {
    await this.initialize();
    
    if (this.useDatabase) {
      const pipeline = [
        { $match: { isActive: true, enterpriseDomain: { $ne: null }, ...(productId && { productId }) } },
        {
          $group: {
            _id: '$enterpriseDomain',
            domain: { $first: '$enterpriseDomain' },
            userCount: { $sum: 1 },
            totalBots: { $sum: '$botCount' },
            totalMessages: { $sum: '$messageCount' },
            totalStorage: { $sum: '$storageUsed' },
            lastActiveTime: { $max: '$lastActiveTime' }
          }
        },
        { $sort: { userCount: -1 } }
      ];
      
      return await User.aggregate(pipeline);
    } else {
      const enterprises = {};
      
      this.memoryData
        .filter(user => user.isActive && user.enterpriseDomain && (!productId || user.productId === productId))
        .forEach(user => {
          if (!enterprises[user.enterpriseDomain]) {
            enterprises[user.enterpriseDomain] = {
              domain: user.enterpriseDomain,
              userCount: 0,
              totalBots: 0,
              totalMessages: 0,
              totalStorage: 0,
              lastActiveTime: new Date(user.lastActiveTime)
            };
          }
          
          const enterprise = enterprises[user.enterpriseDomain];
          enterprise.userCount++;
          enterprise.totalBots += user.botCount || 0;
          enterprise.totalMessages += user.messageCount || 0;
          enterprise.totalStorage += user.storageUsed || 0;
          
          const userActiveTime = new Date(user.lastActiveTime);
          if (userActiveTime > enterprise.lastActiveTime) {
            enterprise.lastActiveTime = userActiveTime;
          }
        });
      
      return Object.values(enterprises).sort((a, b) => b.userCount - a.userCount);
    }
  }

  // 获取数据库连接状态
  getDatabaseStatus() {
    return {
      useDatabase: this.useDatabase,
      isConnected: this.useDatabase ? database.isConnected() : false,
      mode: this.useDatabase ? 'MongoDB' : 'Memory'
    };
  }

  // 获取数据统计
  async getDataStats() {
    await this.initialize();
    
    if (this.useDatabase && database.isConnected()) {
      return await database.getStats();
    } else {
      return {
        mode: 'memory',
        totalRecords: this.memoryData.length,
        activeRecords: this.memoryData.filter(u => u.isActive).length
      };
    }
  }
}

// 导出单例
const dataService = new DataService();
module.exports = dataService;