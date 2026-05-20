const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const authRoutes = require('./routes/auth');
const tournamentRoutes = require('./routes/tournaments');
const bookingRoutes = require('./routes/bookings');
const paymentRoutes = require('./routes/payments');
const teamRoutes = require('./routes/teams');
const teamPaymentRoutes = require('./routes/teamPayments');
const cashfreePaymentRoutes = require('./routes/cashfreePayments');
const adminManagementRoutes = require('./routes/adminManagement');

dotenv.config({ path: './config.env' });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://jeganjb23it_db_user:zZAijtfE6kptrQim@cluster0.x8cocuy.mongodb.net/tournament-app?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('MongoDB Atlas connected successfully'))
.catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/team-payments', teamPaymentRoutes);
app.use('/api/cashfree-payments', cashfreePaymentRoutes);
app.use('/api/admin-management', adminManagementRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ message: 'Tournament Management API is running!' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
