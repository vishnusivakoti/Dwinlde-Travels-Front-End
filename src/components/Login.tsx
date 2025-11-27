import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './Login.css';

interface LocationState {
  from?: Location;
  trainId?: number;
  returnTo?: string;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [isLogin, setIsLogin] = useState<boolean>(true);
  const [bookingReference, setBookingReference] = useState<string>('');
  const [pnrData, setPnrData] = useState<any>(null);
  const [pnrLoading, setPnrLoading] = useState<boolean>(false);
  const [pnrError, setPnrError] = useState<string>('');

  const locationState = location.state as LocationState;
  const from = locationState?.from?.pathname || '/';
  const trainId = locationState?.trainId;
  const returnTo = locationState?.returnTo || '/';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Login API call
        const response = await axios.post('http://localhost:8787/security/authenticate', {
          username: username,
          password: password
        });

        if (response.status === 200) {
          const token = response.data; // response is the token string

          // Extract role using the token
          const roleRes = await axios.get(`http://localhost:8787/API/extract/${token}`);
          const role = roleRes.data; // assuming role is returned as plain string

          localStorage.setItem('authToken', token);
          localStorage.setItem('username', username);
          localStorage.setItem('role', role);

          // Clear stored redirect data
          localStorage.removeItem('redirectAfterLogin');
          localStorage.removeItem('selectedTrainId');

          if (role === 'ROLE_ADMIN') {
            navigate('/admin-dashboard');
          } else {
            // Stay on landing page after login
            navigate('/', { replace: true });
          }
        }
      } else {
        // Signup logic (implement based on your API)
        alert('Signup functionality to be implemented');
      }
      
    } catch (error: any) {
      console.error('Authentication failed:', error);
      if (error.response?.status === 401) {
        alert('Invalid username or password');
      } else {
        alert('Authentication failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsLogin(!isLogin);
    setUsername('');
    setPassword('');
  };

  // PNR Status handler
  const handleCheckPNR = async () => {
    if (!bookingReference) return;
    setPnrLoading(true);
    setPnrError('');
    setPnrData(null);
    try {
      const token = localStorage.getItem('authToken');
      const config = token
        ? { headers: { Authorization: `Bearer ${token}` } }
        : {};
      const res = await axios.get(
        `http://localhost:8787/booking/user/booking/reference/${bookingReference}`,
        config
      );
      setPnrData(res.data);
    } catch (err: any) {
      setPnrError('PNR not found or unauthorized.');
    } finally {
      setPnrLoading(false);
    }
  };

  return (
    <div className="login-root">
      <div className="bg-image"></div>
      <header className="main-header">
        <div className="header-left">
          <span className="logo">DwindleTravels</span>
          <button className="home-btn" onClick={() => navigate('/')}>
            <span role="img" aria-label="home">🏠</span> Home
          </button>
        </div>
      </header>
      <div className="login-container">
        <div className="login-card">
          <div className="tab-group">
            <button
              className={`tab ${isLogin ? 'active' : ''}`}
              onClick={() => setIsLogin(true)}
            >
              Login
            </button>
            <button
              className={`tab ${!isLogin ? 'active' : ''}`}
              onClick={() => setIsLogin(false)}
            >
              Signup
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="auth-form">
            <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
            
            {!isLogin && (
              <input
                type="text"
                placeholder="Full Name"
                required
              />
            )}
            
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            
            {isLogin && (
              <div className="forgot-password">
                <a href="#" onClick={(e) => e.preventDefault()}>
                  Forgot Password?
                </a>
              </div>
            )}
            
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading 
                ? 'Processing...' 
                : isLogin 
                  ? 'Login' 
                  : 'Create Account'
              }
            </button>
          </form>
          
          <div className="toggle-mode">
            <span>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button 
                type="button" 
                className="toggle-btn" 
                onClick={handleToggleMode}
              >
                {isLogin ? 'Sign Up' : 'Login'}
              </button>
            </span>
          </div>
          
          {/* PNR Section */}
          <div className="pnr-section">
            <h3>Check PNR Status</h3>
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <input
                type="text"
                placeholder="Enter Booking Reference"
                value={bookingReference}
                onChange={(e) => setBookingReference(e.target.value)}
                className="pnr-input"
              />
              <button
                type="button"
                className="pnr-btn"
                onClick={handleCheckPNR}
                disabled={pnrLoading || !bookingReference}
              >
                {pnrLoading ? 'Checking...' : 'Check PNR Status'}
              </button>
            </div>
            {pnrError && <div className="pnr-error">{pnrError}</div>}
            {pnrData && (
              <div
                className={`pnr-card ${pnrData.bookingStatus === 'CONFIRMED' ? 'confirmed' : ''}`}
              >
                <h2>
                  Booking Reference: <span>{pnrData.formattedBookingReference}</span>
                </h2>
                <p>
                  <strong>Passenger:</strong> {pnrData.passengerName} ({pnrData.gender}, Age: {pnrData.age})
                </p>
                <p>
                  <strong>Source:</strong> {pnrData.source} &nbsp;
                  <strong>Destination:</strong> {pnrData.destination}
                </p>
                <p>
                  <strong>Travel Date:</strong> {pnrData.travelDate}
                </p>
                <p>
                  <strong>Route:</strong> {pnrData.routeDescription}
                </p>
                <p>
                  <strong>Tickets:</strong> {pnrData.numberOfTickets}
                </p>
                <p>
                  <strong>Total Amount:</strong> ₹{pnrData.totalAmount}
                </p>
                <p>
                  <strong>Status:</strong> <span>{pnrData.bookingStatusDisplay}</span>
                </p>
                <p>
                  <strong>Booking Date:</strong> {pnrData.bookingDateTime}
                </p>
                <p>
                  <strong>Route Type:</strong> {pnrData.routeTypeDisplay}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
