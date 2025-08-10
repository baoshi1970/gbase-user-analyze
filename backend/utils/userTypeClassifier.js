const userTypeClassifier = {
  // 教育机构常见后缀
  education: [
    '.edu', '.edu.cn', '.ac.cn', '.edu.au', '.edu.sg', '.edu.hk',
    'university.edu', 'college.edu', '.stu.edu.cn', '.alumni.edu'
  ],
  
  // 政府机关后缀
  government: [
    '.gov', '.gov.cn', '.mil', '.mil.cn', '.org.cn', '.net.cn'
  ],
  
  // 企业邮箱常见后缀（非免费邮箱）
  enterprise: [
    // 排除免费邮箱服务商
    'exclude_free_email'
  ],
  
  // 免费邮箱服务商（个人用户）
  personal: [
    'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'qq.com',
    '163.com', '126.com', 'sina.com', 'sohu.com', 'foxmail.com',
    'live.com', 'msn.com', 'aol.com', 'icloud.com', '139.com',
    'aliyun.com', 'yeah.net', 'tom.com'
  ],
  
  // 非营利组织
  nonprofit: [
    '.org', '.ngo'
  ]
};

function classifyUserByEmail(email) {
  if (!email || typeof email !== 'string') {
    return 'unknown';
  }
  
  const emailLower = email.toLowerCase();
  const domain = emailLower.split('@')[1];
  
  if (!domain) {
    return 'unknown';
  }
  
  // 检查教育机构
  for (const suffix of userTypeClassifier.education) {
    if (domain.endsWith(suffix) || domain.includes('.edu')) {
      return 'education';
    }
  }
  
  // 检查政府机关
  for (const suffix of userTypeClassifier.government) {
    if (domain.endsWith(suffix)) {
      return 'government';
    }
  }
  
  // 检查非营利组织
  for (const suffix of userTypeClassifier.nonprofit) {
    if (domain.endsWith(suffix)) {
      return 'nonprofit';
    }
  }
  
  // 检查个人邮箱（免费邮箱）
  for (const freeEmail of userTypeClassifier.personal) {
    if (domain === freeEmail) {
      return 'personal';
    }
  }
  
  // 如果不是免费邮箱，通常是企业邮箱
  return 'enterprise';
}

function getUserTypeStats(users, productId = null) {
  const stats = {
    personal: 0,
    enterprise: 0,
    education: 0,
    government: 0,
    nonprofit: 0,
    unknown: 0
  };
  
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;
  
  filteredUsers.forEach(user => {
    const userType = classifyUserByEmail(user.email);
    stats[userType]++;
  });
  
  return stats;
}

function getUserTypeDistribution(users, productId = null) {
  const stats = getUserTypeStats(users, productId);
  const filteredUsers = productId ? 
    users.filter(user => user.productId === productId) : 
    users;
  const total = filteredUsers.length;
  
  const distribution = {};
  Object.keys(stats).forEach(type => {
    distribution[type] = {
      count: stats[type],
      percentage: total > 0 ? (stats[type] / total * 100).toFixed(2) : 0
    };
  });
  
  return distribution;
}

module.exports = {
  classifyUserByEmail,
  getUserTypeStats,
  getUserTypeDistribution,
  userTypeClassifier
};