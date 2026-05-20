const fs = require('fs');
const path = require('path');

// Your MongoDB Atlas connection string
const MONGODB_URI = 'mongodb+srv://jeganjb23it_db_user:zZAijtfE6kptrQim@cluster0.x8cocuy.mongodb.net/tournament-app?retryWrites=true&w=majority&appName=Cluster0';

// Backend .env content
const backendEnvContent = `# MongoDB Atlas Connection
MONGODB_URI=${MONGODB_URI}

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random_12345

# Razorpay Configuration (Sandbox) - Replace with your actual keys
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
CLIENT_URL=http://localhost:3000
`;

// Frontend .env content
const frontendEnvContent = `# Razorpay Configuration (Sandbox) - Replace with your actual keys
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id_here
`;

// Create backend .env file
const backendEnvPath = path.join(__dirname, 'backend', '.env');
fs.writeFileSync(backendEnvPath, backendEnvContent);
console.log('✅ Backend .env file created successfully!');

// Create frontend .env file
const frontendEnvPath = path.join(__dirname, 'frontend', '.env');
fs.writeFileSync(frontendEnvPath, frontendEnvContent);
console.log('✅ Frontend .env file created successfully!');

console.log('\n🎉 Environment files created with your MongoDB Atlas connection string!');
console.log('\n📝 Next steps:');
console.log('1. Get your Razorpay API keys from https://dashboard.razorpay.com/');
console.log('2. Replace the placeholder Razorpay keys in both .env files');
console.log('3. Run: npm run install-all');
console.log('4. Run: npm run dev');
console.log('\n🔗 Your MongoDB Atlas is configured and ready to use!');

