# 🏆 Tournament Management Web Application

A comprehensive tournament management system built with the MERN stack, featuring Razorpay payments, NFT tickets, and dual role authentication (User/Admin).

## ✨ Features

### 🔐 Dual Login System
- **User Role**: Browse tournaments, join with payment, view booking history
- **Admin Role**: Create tournaments, manage participants, cancel tournaments
- JWT-based authentication with role-based access control

### 💳 Payment Integration
- **Razorpay Sandbox**: Real payment processing for tournament entry fees
- Secure payment verification and order management
- Mock refund system for cancelled tournaments

### 🎫 NFT Tickets
- **ERC-721 Smart Contract**: Deployable on Polygon testnet
- Unique NFT tickets for each tournament booking
- QR code generation for ticket verification
- Blockchain-based ownership and authenticity

### 📊 Admin Dashboard
- Tournament creation and management
- Participant tracking and statistics
- Prize pool calculations
- Tournament cancellation with refund processing

### 👤 User Dashboard
- Browse available tournaments
- Secure payment integration
- NFT ticket generation and display
- Booking history and status tracking

## 🛠️ Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB Atlas** for database
- **JWT** for authentication
- **Razorpay** for payments
- **bcryptjs** for password hashing

### Frontend
- **React.js** with React Router
- **Bootstrap 5** for styling
- **Axios** for API calls
- **React Toastify** for notifications

### Blockchain
- **Solidity** smart contracts
- **OpenZeppelin** contracts library
- **Hardhat** for development and deployment
- **Polygon** testnet for deployment

## 📁 Project Structure

```
tournament-management-app/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Tournament.js
│   │   └── Booking.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tournaments.js
│   │   ├── bookings.js
│   │   └── payments.js
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── UserDashboard.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── TournamentDetails.js
│   │   │   ├── BookingConfirmation.js
│   │   │   ├── MyBookings.js
│   │   │   └── ProtectedRoute.js
│   │   ├── contexts/
│   │   │   └── AuthContext.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── contracts/
│   ├── TournamentTicketNFT.sol
│   ├── hardhat.config.js
│   ├── package.json
│   └── scripts/
│       ├── deploy.js
│       └── interact.js
├── package.json
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB Atlas account
- Razorpay account (for sandbox)
- MetaMask wallet (for blockchain features)

### 1. Clone and Install Dependencies

```bash
# Clone the repository
git clone <repository-url>
cd tournament-management-app

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install smart contract dependencies
cd ../contracts
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory:

```env
# MongoDB Atlas Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tournament-app?retryWrites=true&w=majority

# JWT Secret
JWT_SECRET=your_super_secret_jwt_key_here

# Razorpay Configuration (Sandbox)
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_razorpay_key_secret_here

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL
CLIENT_URL=http://localhost:3000
```

### 3. Razorpay Setup

1. Sign up at [Razorpay Dashboard](https://dashboard.razorpay.com/)
2. Get your sandbox API keys from the dashboard
3. Update the `.env` file with your keys
4. Add your Razorpay key to frontend environment

Create `frontend/.env`:
```env
REACT_APP_RAZORPAY_KEY_ID=rzp_test_your_key_id_here
```

### 4. MongoDB Atlas Setup

1. Create a MongoDB Atlas account
2. Create a new cluster
3. Get your connection string
4. Update the `MONGODB_URI` in your `.env` file

### 5. Smart Contract Setup

```bash
cd contracts

# Compile contracts
npx hardhat compile

# Deploy to Polygon Mumbai testnet
npx hardhat run scripts/deploy.js --network polygonMumbai
```

### 6. Run the Application

```bash
# From the root directory
npm run dev
```

This will start both the backend server (port 5000) and frontend (port 3000).

## 🎮 Usage Guide

### For Users

1. **Register/Login**: Create an account with "User" role
2. **Browse Tournaments**: View available tournaments on the dashboard
3. **Join Tournament**: Click "Join Tournament" and complete payment
4. **Get NFT Ticket**: Receive your unique NFT ticket after payment
5. **View Bookings**: Check your booking history in "My Bookings"

### For Admins

1. **Register/Login**: Create an account with "Admin" role
2. **Create Tournament**: Use the "Create New Tournament" button
3. **Manage Participants**: View and track tournament participants
4. **Cancel Tournament**: Cancel tournaments and trigger refunds
5. **View Statistics**: Monitor total tournaments, bookings, and prize pools

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Tournaments
- `GET /api/tournaments` - Get all tournaments
- `GET /api/tournaments/:id` - Get single tournament
- `POST /api/tournaments` - Create tournament (Admin)
- `PUT /api/tournaments/:id` - Update tournament (Admin)
- `POST /api/tournaments/:id/cancel` - Cancel tournament (Admin)
- `GET /api/tournaments/:id/participants` - Get participants (Admin)

### Bookings
- `GET /api/bookings/my-bookings` - Get user's bookings
- `GET /api/bookings/:id` - Get single booking
- `POST /api/bookings` - Create booking
- `PUT /api/bookings/:id/status` - Update booking status (Admin)

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify-payment` - Verify payment
- `GET /api/payments/:paymentId` - Get payment details
- `POST /api/payments/refund` - Process refund (Mock)

## 🎫 NFT Smart Contract

### Features
- **ERC-721 Standard**: Compliant NFT implementation
- **Tournament Tickets**: Unique tickets for each booking
- **Metadata Support**: Custom metadata for each ticket
- **Transfer Restrictions**: Prevents transfer of used/refunded tickets
- **Admin Controls**: Mint, use, and refund ticket functions

### Deployment
```bash
cd contracts
npx hardhat run scripts/deploy.js --network polygonMumbai
```

### Interaction
```bash
npx hardhat run scripts/interact.js --network polygonMumbai
```

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcryptjs for secure password storage
- **Role-based Access**: Admin and user role separation
- **Payment Verification**: Razorpay signature verification
- **Input Validation**: Server-side validation for all inputs

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### Smart Contract Testing
```bash
cd contracts
npx hardhat test
```

## 🚀 Deployment

### Backend Deployment (Heroku)
1. Create a Heroku app
2. Set environment variables in Heroku dashboard
3. Deploy using Git

### Frontend Deployment (Netlify/Vercel)
1. Build the React app: `npm run build`
2. Deploy the build folder to your hosting service

### Smart Contract Deployment
1. Deploy to Polygon mainnet for production
2. Update contract addresses in your application
3. Verify contracts on PolygonScan

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Check your MongoDB Atlas connection string
   - Ensure your IP is whitelisted in Atlas

2. **Razorpay Payment Failed**
   - Verify your Razorpay keys are correct
   - Check if you're using sandbox keys for testing

3. **Smart Contract Deployment Failed**
   - Ensure you have enough MATIC for gas fees
   - Check your private key is correct

4. **Frontend Build Errors**
   - Clear node_modules and reinstall
   - Check for missing environment variables

## 📝 Environment Variables Reference

### Backend (.env)
```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_jwt_secret
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_KEY_SECRET=your_razorpay_secret
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_RAZORPAY_KEY_ID=rzp_test_...
```

### Smart Contracts (.env)
```env
PRIVATE_KEY=your_wallet_private_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## 🎯 Future Enhancements

- [ ] Real-time notifications
- [ ] Tournament streaming integration
- [ ] Advanced analytics dashboard
- [ ] Mobile app development
- [ ] Multi-language support
- [ ] Advanced NFT utilities
- [ ] Tournament bracket management
- [ ] Prize distribution automation

---

**Built with ❤️ for the tournament management community**
#   T o u r n a m e n t - B o o k i n g - W e b - P l a t f o r m  
 