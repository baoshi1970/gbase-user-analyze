# API安全认证使用指南

## ✅ 第2步执行完成 - API安全认证

### 🔐 认证机制

**JWT Token认证**
- 所有API端点现已受JWT保护
- Token有效期：24小时
- 支持角色权限控制

### 👥 测试账户

| 用户名 | 密码 | 角色 | 权限 |
|--------|------|------|------|
| admin | admin123 | admin | 完全访问权限 |
| analyst | analyst123 | analyst | 分析数据权限 |

### 🔑 登录方法

```bash
# 登录获取token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# 响应示例
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "admin",
      "role": "admin"
    }
  }
}
```

### 🛡️ 使用API

```bash
# 使用token访问受保护的API
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:3001/api/products
```

### 📊 安全功能

**频率限制**
- 一般API：15分钟内100次请求
- 登录API：15分钟内5次尝试  
- 搜索API：1分钟内20次请求

**输入验证**
- XSS防护
- 参数长度限制
- 产品ID白名单验证

**安全响应头**
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options

**可疑活动监控**
- SQL注入检测
- 脚本注入检测
- 管理路径访问监控

### ⚠️ 注意事项

1. **生产环境**：必须修改 `.env` 文件中的 `JWT_SECRET`
2. **HTTPS**：生产环境应启用HTTPS
3. **Token存储**：前端应安全存储token（建议HttpOnly cookie）

### 🔄 下一步建议

继续执行第3步：**完善环境配置和数据库集成**