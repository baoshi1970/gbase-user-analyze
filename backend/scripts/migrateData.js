const mongoose = require('mongoose');
require('dotenv').config();

const database = require('../config/database');
const User = require('../models/userModel');

// 原始示例数据
const sampleUsers = [
  // GBase用户
  {
    email: 'user1@gmail.com',
    productId: 'gbase',
    registeredTime: '2024-01-15',
    lastActiveTime: '2024-08-09',
    botCount: 3,
    messageCount: 1250,
    storageUsed: 150
  },
  {
    email: 'student@university.edu',
    productId: 'gbase',
    registeredTime: '2024-02-20',
    lastActiveTime: '2024-08-08',
    botCount: 2,
    messageCount: 890,
    storageUsed: 75
  },
  {
    email: 'admin@company.com',
    productId: 'gbase',
    registeredTime: '2024-03-10',
    lastActiveTime: '2024-08-10',
    botCount: 15,
    messageCount: 5670,
    storageUsed: 2048
  },
  
  // GBaseSupport用户
  {
    email: 'support1@company.com',
    productId: 'gbase-support',
    registeredTime: '2024-03-15',
    lastActiveTime: '2024-08-09',
    botCount: 0,
    messageCount: 450,
    storageUsed: 20,
    ticketCount: 45,
    responseTime: 2.5,
    satisfactionScore: 4.2
  },
  {
    email: 'admin@company.com', // 同一用户使用多个产品
    productId: 'gbase-support',
    registeredTime: '2024-03-12',
    lastActiveTime: '2024-08-08',
    botCount: 0,
    messageCount: 1200,
    storageUsed: 50,
    ticketCount: 120,
    responseTime: 1.8,
    satisfactionScore: 4.5
  },
  
  // Felo Subtitles用户
  {
    email: 'creator@media.com',
    productId: 'felo-subtitles',
    registeredTime: '2024-04-01',
    lastActiveTime: '2024-08-10',
    botCount: 0,
    messageCount: 0,
    storageUsed: 500,
    subtitleCount: 25,
    translationCount: 15,
    exportCount: 40
  },
  {
    email: 'user1@gmail.com', // 同一用户使用多个产品
    productId: 'felo-subtitles',
    registeredTime: '2024-04-10',
    lastActiveTime: '2024-08-07',
    botCount: 0,
    messageCount: 0,
    storageUsed: 200,
    subtitleCount: 8,
    translationCount: 5,
    exportCount: 13
  },
  
  // GBaseGTM用户
  {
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
    roi: 3.4
  },
  {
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
    roi: 2.1
  }
];

// 用户类型分类函数
function classifyUserType(email) {
  if (email.includes('@gmail.com') || email.includes('@yahoo.com') || email.includes('@hotmail.com')) {
    return 'personal';
  } else if (email.includes('.edu')) {
    return 'education';
  } else if (email.includes('.gov')) {
    return 'government';
  } else if (email.includes('@')) {
    return 'enterprise';
  }
  return 'other';
}

// 获取企业域名
function getEnterpriseDomain(email) {
  const emailParts = email.split('@');
  if (emailParts.length === 2) {
    const domain = emailParts[1].toLowerCase();
    const personalDomains = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', '163.com', 'qq.com'];
    if (!personalDomains.includes(domain)) {
      return domain;
    }
  }
  return null;
}

async function migrateData() {
  try {
    console.log('🚀 开始数据迁移...');
    
    // 连接数据库
    await database.connect();
    
    // 清空现有数据（可选）
    const existingCount = await User.countDocuments();
    if (existingCount > 0) {
      console.log(`⚠️ 发现 ${existingCount} 条现有记录`);
      const shouldClear = process.argv.includes('--clear');
      
      if (shouldClear) {
        console.log('🗑️ 清空现有数据...');
        await User.deleteMany({});
        console.log('✅ 现有数据已清空');
      } else {
        console.log('💡 使用 --clear 参数来清空现有数据');
      }
    }
    
    // 处理和插入数据
    const processedUsers = sampleUsers.map((user, index) => ({
      ...user,
      registeredTime: new Date(user.registeredTime),
      lastActiveTime: new Date(user.lastActiveTime),
      userType: classifyUserType(user.email),
      enterpriseDomain: getEnterpriseDomain(user.email),
      isActive: true,
      tags: []
    }));
    
    console.log(`📝 准备插入 ${processedUsers.length} 条用户记录...`);
    
    // 批量插入数据
    let insertedCount = 0;
    let skippedCount = 0;
    
    for (const userData of processedUsers) {
      try {
        await User.create(userData);
        insertedCount++;
        console.log(`✅ 插入用户: ${userData.email} (${userData.productId})`);
      } catch (error) {
        if (error.code === 11000) { // 重复键错误
          console.log(`⚠️ 跳过重复用户: ${userData.email} (${userData.productId})`);
          skippedCount++;
        } else {
          console.error(`❌ 插入用户失败 ${userData.email}:`, error.message);
        }
      }
    }
    
    console.log('\n📊 数据迁移统计:');
    console.log(`✅ 成功插入: ${insertedCount} 条记录`);
    console.log(`⚠️ 跳过重复: ${skippedCount} 条记录`);
    
    // 验证数据
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const productStats = await User.aggregate([
      { $group: { _id: '$productId', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('\n📈 数据验证结果:');
    console.log(`👥 总用户数: ${totalUsers}`);
    console.log(`✅ 活跃用户数: ${activeUsers}`);
    console.log('\n📊 按产品分布:');
    productStats.forEach(stat => {
      console.log(`  ${stat._id}: ${stat.count} 用户`);
    });
    
    // 创建索引
    console.log('\n🔍 创建数据库索引...');
    await User.createIndexes();
    console.log('✅ 索引创建完成');
    
    console.log('\n🎉 数据迁移完成！');
    
  } catch (error) {
    console.error('❌ 数据迁移失败:', error);
    process.exit(1);
  } finally {
    await database.disconnect();
    console.log('👋 数据库连接已关闭');
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  migrateData().then(() => {
    console.log('🏁 迁移脚本执行完成');
    process.exit(0);
  }).catch((error) => {
    console.error('💥 迁移脚本执行失败:', error);
    process.exit(1);
  });
}

module.exports = migrateData;