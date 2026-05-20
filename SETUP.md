# 🚀 Tournament Management App - Setup Guide

This guide will help you set up the Tournament Management Web Application step by step.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **MongoDB Atlas Account** - [Sign up here](https://www.mongodb.com/atlas)
- **Razorpay Account** - [Sign up here](https://razorpay.com/)
- **MetaMask Wallet** - [Install here](https://metamask.io/)

## 🔧 Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd tournament-management-app
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install smart contract dependencies
cd ../contracts
npm install
```

### 3. MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new account or sign in
3. Create a new cluster (free tier is sufficient)
4. Create a database user:
   - Go to "Database Access"
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create a username and password
5. Whitelist your IP address:
   - Go to "Network Access"
   - Click "Add IP Address"
   - Add your current IP or use "0.0.0.0/0" for all IPs (not recommended for production)
6. Get your connection string:
   - Go to "Clusters"
   - Click "Connect"
   - Choose "Connect your application"
   - Copy the connection string

### 4. Razorpay Setup

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up or sign in
3. Go to "Settings" > "API Keys"
4. Generate test API keys (for development)
5. Copy your "Key ID" and "Key Secret"

### 5. Environment Configuration

Create a `.env` file in the root directory:

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tournament-app?retryWrites=true&w=majority

# JWT Secret (generate a random string)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random

# Razorpay Configuration (Sandbox)
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
CLIENT_URL=http://localhost:3000
```

Create `frontend/.env`:

```env
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id_here
```

### 6. Smart Contract Setup (Optional for Basic Testing)

If you want to test the NFT functionality:

1. Install MetaMask browser extension
2. Create a new wallet or import existing
3. Get some test MATIC from [Polygon Faucet](https://faucet.polygon.technology/)
4. Create `contracts/.env`:

```env
PRIVATE_KEY=your_wallet_private_key_here
POLYGONSCAN_API_KEY=your_polygonscan_api_key_here
```

### 7. Run the Application

```bash
# From the root directory
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Frontend on http://localhost:3000

## 🎮 Testing the Application

### 1. Create Test Accounts

1. Go to http://localhost:3000/register
2. Create a **User** account:
   - Name: Test User
   - Email: user@test.com
   - Password: password123
   - Role: User
3. Create an **Admin** account:
   - Name: Test Admin
   - Email: admin@test.com
   - Password: password123
   - Role: Admin

### 2. Test Admin Features

1. Login as admin
2. Create a new tournament:
   - Name: Test Tournament
   - Description: A test tournament
   - Date: Future date
   - Entry Fee: 100
   - Max Participants: 10
3. View the created tournament

### 3. Test User Features

1. Login as user
2. Browse available tournaments
3. Click "Join Tournament"
4. Complete the Razorpay payment (use test card: 4111 1111 1111 1111)
5. View your NFT ticket
6. Check "My Bookings"

### 4. Test Payment Flow

Use these test card details for Razorpay sandbox:

**Success Cards:**
- 4111 1111 1111 1111 (Visa)
- 5555 5555 5555 4444 (Mastercard)

**Failure Cards:**
- 4000 0000 0000 0002 (Declined)
- 4000 0000 0000 9995 (Insufficient funds)

**CVV:** Any 3 digits
**Expiry:** Any future date
**Name:** Any name

## 🔍 Troubleshooting

### Common Issues and Solutions

#### 1. MongoDB Connection Error
```
Error: connect ECONNREFUSED
```
**Solution:**
- Check your MongoDB Atlas connection string
- Ensure your IP is whitelisted
- Verify database user credentials

#### 2. Razorpay Payment Failed
```
Payment failed: Invalid key
```
**Solution:**
- Verify your Razorpay keys are correct
- Ensure you're using sandbox keys for testing
- Check if the key ID starts with "rzp_test_"

#### 3. Frontend Build Errors
```
Module not found: Can't resolve 'axios'
```
**Solution:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

#### 4. Smart Contract Deployment Failed
```
Error: insufficient funds
```
**Solution:**
- Get test MATIC from Polygon faucet
- Check your wallet has enough balance for gas fees

#### 5. CORS Errors
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:**
- Ensure backend is running on port 5000
- Check CORS configuration in server.js
- Verify frontend proxy settings

### Environment Variables Checklist

Make sure you have all required environment variables:

**Backend (.env):**
- [ ] MONGODB_URI
- [ ] JWT_SECRET
- [ ] RAZORPAY_KEY_ID
- [ ] RAZORPAY_KEY_SECRET
- [ ] PORT
- [ ] CLIENT_URL

**Frontend (.env):**
- [ ] REACT_APP_RAZORPAY_KEY_ID

**Smart Contracts (.env):**
- [ ] PRIVATE_KEY (optional)
- [ ] POLYGONSCAN_API_KEY (optional)

## 🎯 Next Steps

Once your application is running:

1. **Customize the UI**: Modify colors, fonts, and layout in `frontend/src/index.css`
2. **Add More Features**: Implement additional tournament features
3. **Deploy to Production**: Follow the deployment guide in README.md
4. **Test NFT Functionality**: Deploy smart contracts and test NFT minting
5. **Add Real-time Features**: Implement WebSocket for live updates

## 📞 Getting Help

If you encounter issues:

1. Check the troubleshooting section above
2. Review the console logs for error messages
3. Ensure all environment variables are set correctly
4. Verify all dependencies are installed
5. Check that all services (MongoDB, Razorpay) are properly configured

## 🎉 Success!

If everything is working correctly, you should see:

- ✅ Backend server running on port 5000
- ✅ Frontend running on port 3000
- ✅ Ability to register/login with both user and admin roles
- ✅ Admin can create tournaments
- ✅ Users can join tournaments with Razorpay payments
- ✅ NFT tickets are generated after successful payments
- ✅ Booking history is displayed correctly

Congratulations! Your Tournament Management Application is ready to use! 🏆
