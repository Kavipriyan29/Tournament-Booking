import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Register from './components/Register';
import UserDashboard from './components/UserDashboard';
import AdminDashboard from './components/AdminDashboard';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import TournamentDetails from './components/TournamentDetails';
import BookingConfirmation from './components/BookingConfirmation';
import MyBookings from './components/MyBookings';
import ProtectedRoute from './components/ProtectedRoute';
import TeamPayment from './components/TeamPayment';
import TeamBookingConfirmation from './components/TeamBookingConfirmation';
import CashfreePayment from './components/CashfreePayment';
import PaymentSuccess from './components/PaymentSuccess';
import NFTTicket from './components/NFTTicket';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <main className="container-fluid py-4">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <DashboardRouter />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/tournament/:id" 
                element={
                  <ProtectedRoute>
                    <TournamentDetails />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/booking/:id" 
                element={
                  <ProtectedRoute>
                    <BookingConfirmation />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/my-bookings" 
                element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/team-payment/:teamId" 
                element={
                  <ProtectedRoute>
                    <TeamPayment />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/team-booking/:teamId" 
                element={
                  <ProtectedRoute>
                    <TeamBookingConfirmation />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/cashfree-payment/:tournamentId" 
                element={
                  <ProtectedRoute>
                    <CashfreePayment />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/payment-success" 
                element={
                  <ProtectedRoute>
                    <PaymentSuccess />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/nft-ticket" 
                element={
                  <ProtectedRoute>
                    <NFTTicket />
                  </ProtectedRoute>
                } 
              />
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
          <ToastContainer
            position="top-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
          />
        </div>
      </Router>
    </AuthProvider>
  );
}

// Component to route to appropriate dashboard based on user role
function DashboardRouter() {
  const { user } = useAuth();
  
  if (user?.role === 'superadmin') {
    return <SuperAdminDashboard />;
  } else if (user?.role === 'admin') {
    return <AdminDashboard />;
  } else {
    return <UserDashboard />;
  }
}

export default App;
