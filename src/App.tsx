import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import TrainList from './components/TrainList';
import Login from './components/Login';
import ConfirmBooking from './components/ConfirmBooking';
import ConfirmBookingWithConnections from './components/ConfirmBookingWithConnections';
import PaymentSuccess from './components/PaymentSuccess';
import AdminDashboard from './components/AdminDashboard';
import PNRStatus from './components/PNRStatus';
import MyBookings from './components/MyBookings';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/trains" element={<TrainList />} />
        <Route path="/login" element={<Login />} />
        <Route path="/confirm-booking" element={<ConfirmBooking />} />
        <Route path="/confirm-booking-connections" element={<ConfirmBookingWithConnections />} />
        <Route path="/payment/success" element={<PaymentSuccess />} />
        <Route path="/payment/cancel" element={<div>Payment Cancelled</div>} />
        <Route path="/payment/error" element={<div>Payment Error</div>} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/pnr-status" element={<PNRStatus />} />
        <Route path="/my-bookings" element={<MyBookings />} />
      </Routes>
    </Router>
  );
};

export default App;
