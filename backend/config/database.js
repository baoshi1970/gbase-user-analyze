const mongoose = require('mongoose');

class Database {
  constructor() {
    this.connection = null;
  }

  async connect() {
    try {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/gbase_analytics';
      
      console.log('🔌 连接到MongoDB数据库...');
      
      // MongoDB连接配置
      const options = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
        maxPoolSize: 10, // 最大连接池大小
        serverSelectionTimeoutMS: 5000, // 服务器选择超时
        socketTimeoutMS: 45000, // Socket超时
        bufferMaxEntries: 0,
        bufferCommands: false,
      };

      this.connection = await mongoose.connect(mongoUri, options);
      
      console.log('✅ MongoDB数据库连接成功');
      console.log(`📊 数据库: ${this.connection.connection.name}`);
      console.log(`🌐 主机: ${this.connection.connection.host}:${this.connection.connection.port}`);

      // 监听连接事件
      mongoose.connection.on('error', (err) => {
        console.error('❌ MongoDB连接错误:', err);
      });

      mongoose.connection.on('disconnected', () => {
        console.warn('⚠️ MongoDB连接断开');
      });

      mongoose.connection.on('reconnected', () => {
        console.log('🔄 MongoDB重新连接成功');
      });

      return this.connection;
    } catch (error) {
      console.error('❌ MongoDB连接失败:', error.message);
      
      // 如果是开发环境且MongoDB未运行，提供帮助信息
      if (process.env.NODE_ENV === 'development') {
        console.log('\n💡 MongoDB连接失败，请确保：');
        console.log('1. MongoDB服务正在运行');
        console.log('2. 检查连接字符串是否正确');
        console.log('3. 如果使用Docker: docker run -d -p 27017:27017 --name mongodb mongo');
        console.log('4. 或安装本地MongoDB服务');
        console.log('\n⚠️ 现在将使用内存数据模式运行...\n');
      }
      
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.connection) {
        await mongoose.connection.close();
        console.log('🔌 MongoDB数据库连接已断开');
      }
    } catch (error) {
      console.error('❌ 断开MongoDB连接时发生错误:', error);
    }
  }

  isConnected() {
    return mongoose.connection.readyState === 1;
  }

  // 获取数据库统计信息
  async getStats() {
    if (!this.isConnected()) {
      return null;
    }

    try {
      const stats = await mongoose.connection.db.stats();
      return {
        database: stats.db,
        collections: stats.collections,
        objects: stats.objects,
        dataSize: Math.round(stats.dataSize / 1024 / 1024 * 100) / 100, // MB
        storageSize: Math.round(stats.storageSize / 1024 / 1024 * 100) / 100, // MB
        indexes: stats.indexes
      };
    } catch (error) {
      console.error('获取数据库统计信息失败:', error);
      return null;
    }
  }
}

// 单例模式
const database = new Database();

module.exports = database;