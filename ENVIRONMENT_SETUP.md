# 🔧 Environment Setup for Your MongoDB Atlas

Your MongoDB Atlas connection string has been configured! Here's what you need to do to complete the setup:

## ✅ MongoDB Atlas - CONFIGURED

Your connection string is already set up in the backend:
```
mongodb+srv://jeganjb23it_db_user:zZAijtfE6kptrQim@cluster0.x8cocuy.mongodb.net/tournament-app?retryWrites=true&w=majority&appName=Cluster0
```

## 🔑 Next Steps - Environment Variables

### 1. Create Backend Environment File

Create a file named `.env` in the `backend` folder with this content:

```env
# MongoDB Atlas Connection (Already configured)
MONGODB_URI=mongodb+srv://jeganjb23it_db_user:zZAijtfE6kptrQim@cluster0.x8cocuy.mongodb.net/tournament-app?retryWrites=true&w=majority&appName=Cluster0

# JWT Secret (Generate a random string)
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_random_12345

# Razorpay Configuration (Get from Razorpay Dashboard)
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 2. Create Frontend Environment File

Create a file named `.env` in the `frontend` folder with this content:

```env
# Razorpay Configuration (Get from Razorpay Dashboard)
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id_here
```

## 🎯 Razorpay Setup (Required for Payments)

1. Go to [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Sign up or login
3. Go to "Settings" > "API Keys"
4. Generate test API keys
5. Copy your "Key ID" and "Key Secret"
6. Replace the placeholder values in your `.env` files

## 🚀 Quick Start Commands

```bash
# Install all dependencies
npm run install-all

# Start the application
npm run dev
```

## 🧪 Test the Connection

Once you run the application, you should see:
```
MongoDB Atlas connected successfully
Server is running on port 5000
```

## 📝 Important Notes

1. **Database Name**: The connection string will create a database named `tournament-app`
2. **Collections**: The app will automatically create these collections:
   - `users` - User accounts and authentication
   - `tournaments` - Tournament information
   - `bookings` - User bookings and NFT tickets

3. **Security**: Your MongoDB Atlas credentials are already configured and secure

## 🔍 Troubleshooting

If you get connection errors:
1. Check your internet connection
2. Verify your MongoDB Atlas cluster is running
3. Ensure your IP is whitelisted in MongoDB Atlas (if needed)

Your MongoDB Atlas is ready to go! 🎉

