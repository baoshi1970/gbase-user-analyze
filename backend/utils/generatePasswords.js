const bcrypt = require('bcryptjs');

async function generatePasswords() {
  const adminPassword = await bcrypt.hash('admin123', 10);
  const analystPassword = await bcrypt.hash('analyst123', 10);
  
  console.log('Admin password hash:', adminPassword);
  console.log('Analyst password hash:', analystPassword);
}

generatePasswords();