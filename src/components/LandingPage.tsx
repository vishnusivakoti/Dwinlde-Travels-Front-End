import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./LandingPage.css";

interface SearchParams {
  from: string;
  to: string;
  travelDate: string;
}

interface Train {
  trainID: number;
  source: string;
  destination: string;
  travelDate: string;
  departureTime: string;
  travelHours: number;
  arrivalTime: string;
  prices: number;
  ticketAvailability: number;
  trainName: string;
}

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"book" | "pnr">("book");
  const [from, setFrom] = useState<string>("Select City");
  const [to, setTo] = useState<string>("Select City");
  const [travelDate, setTravelDate] = useState<string>("");
  const [fromTouched, setFromTouched] = useState<boolean>(false);
  const [toTouched, setToTouched] = useState<boolean>(false);

  // PNR state
  const [pnr, setPnr] = useState<string>("Enter Booking Reference No");
  const [pnrTouched, setPnrTouched] = useState<boolean>(false);

  // Train search state
  const [loading, setLoading] = useState<boolean>(false);

  // User profile state
  const [userRole, setUserRole] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [profileLoading, setProfileLoading] = useState<boolean>(false);

  // Authentication check function
  const isAuthenticated = (): boolean => {
    const token = localStorage.getItem('authToken');
    if (!token) return false;

    try {
      const tokenData = JSON.parse(atob(token.split('.')[1]));
      const currentTime = Date.now() / 1000;
      return tokenData.exp > currentTime;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  };

  // Extract user role and username from token
  const extractUserInfo = async (): Promise<void> => {
    const token = localStorage.getItem('authToken');
    if (!token) return;

    try {
      setProfileLoading(true);

      // Extract role
      const roleResponse = await axios.get(`http://localhost:8787/API/extract/${token}`);
      if (roleResponse.status === 200 && roleResponse.data) {
        setUserRole(roleResponse.data);
        localStorage.setItem('userRole', roleResponse.data);
      }

      // Extract username
      const usernameResponse = await axios.get(`http://localhost:8787/API/extract/username/${token}`);
      if (usernameResponse.status === 200 && usernameResponse.data) {
        setUsername(usernameResponse.data);
        localStorage.setItem('extractedUsername', usernameResponse.data);
      }

    } catch (error) {
      console.error('Error extracting user info:', error);
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setProfileLoading(false);
    }
  };

  // FIXED: Enhanced logout function
  const handleLogout = async (): Promise<void> => {
    console.log('Logging out user...');
    
    try {
      // Close profile menu immediately
      setShowProfileMenu(false);
      
      // Clear all state
      setUserRole("");
      setUsername("");
      setProfileLoading(false);
      
      // Clear all localStorage items
      localStorage.clear();
      
      // Small delay to ensure state is cleared
      setTimeout(() => {
        // Navigate to home page and replace history
        navigate('/', { replace: true });
        
        // Force a complete page refresh for clean state
        window.location.reload();
      }, 100);
      
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback: clear storage and reload
      localStorage.clear();
      window.location.href = '/';
    }
  };

  // FIXED: Handle profile button click
  const handleProfileClick = (e: React.MouseEvent): void => {
    e.stopPropagation();
    
    if (isAuthenticated()) {
      setShowProfileMenu(prev => !prev);
    } else {
      navigate('/login');
    }
  };

  // FIXED: Close dropdown when clicking outside
  const handleClickOutside = (e: React.MouseEvent): void => {
    const target = e.target as Element;
    if (showProfileMenu && !target.closest('.profile-section')) {
      setShowProfileMenu(false);
    }
  };

  // Field focus logic
  const handleFromFocus = (): void => {
    if (!fromTouched && from === "Select City") {
      setFrom("");
      setFromTouched(true);
    }
  };

  const handleToFocus = (): void => {
    if (!toTouched && to === "Select City") {
      setTo("");
      setToTouched(true);
    }
  };

  // Search trains via Axios
  const handleSearch = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    
    // Validation
    if (
      !fromTouched ||
      !toTouched ||
      !from.trim() ||
      !to.trim() ||
      !travelDate ||
      from === "Select City" ||
      to === "Select City"
    ) {
      alert("Please enter Source, Destination, and Travel Date.");
      return;
    }

    setLoading(true);

    try {
      const res = await axios.get<Train[]>(
        `http://localhost:8787/train/user/findTrains/available?source=${encodeURIComponent(from)}&destination=${encodeURIComponent(to)}&travelDate=${travelDate}`
      );

      const searchParams = { from, to, travelDate };
      
      navigate('/trains', { 
        state: { 
          trains: res.data || [],
          searchParams: searchParams,
          error: ""
        }
      });

    } catch (err) {
      console.error("Search error:", err);
      const searchParams = { from, to, travelDate };
      
      navigate('/trains', { 
        state: { 
          trains: [],
          error: "Error searching for trains. Please try again.",
          searchParams: searchParams
        }
      });
    } finally {
      setLoading(false);
    }
  };

  // Clear placeholder in PNR on focus
  const handlePnrFocus = (): void => {
    if (!pnrTouched && pnr === "Enter Booking Reference No") {
      setPnr("");
      setPnrTouched(true);
    }
  };

  const handleTabClick = (tab: "book" | "pnr"): void => {
    setActiveTab(tab);
  };

  const handlePnrSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!pnrTouched || !pnr || pnr === "Enter Booking Reference No") {
      alert("Please enter a valid Booking Reference No.");
      return;
    }
    navigate('/pnr-status', { state: { bookingReference: pnr } });
  };

  // Profile menu actions
  const handleViewProfile = (): void => {
    console.log('View Profile clicked');
    setShowProfileMenu(false);
    alert('Profile page coming soon!');
  };

  const handleMyBookings = (): void => {
    console.log('My Bookings clicked');
    setShowProfileMenu(false);
    navigate('/my-bookings');
  };

  // Extract user info when component mounts if authenticated
  useEffect(() => {
    if (isAuthenticated()) {
      const storedRole = localStorage.getItem('userRole');
      const storedUsername = localStorage.getItem('extractedUsername');
      
      if (storedRole && storedUsername) {
        setUserRole(storedRole);
        setUsername(storedUsername);
      } else {
        extractUserInfo();
      }
    }
  }, []);

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showProfileMenu && !target.closest('.profile-section')) {
        setShowProfileMenu(false);
      }
    };

    if (showProfileMenu) {
      document.addEventListener('click', handleDocumentClick);
    }

    return () => {
      document.removeEventListener('click', handleDocumentClick);
    };
  }, [showProfileMenu]);

  // Get today's date for min date attribute
  const getTodayDate = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  return (
    <div className="landing-root" onClick={handleClickOutside}>
      <div className="bg-image"></div>
      
      {/* Floating Elements for Better UI */}
      <div className="floating-elements">
        <div className="floating-circle circle-1"></div>
        <div className="floating-circle circle-2"></div>
        <div className="floating-circle circle-3"></div>
      </div>
      
      {/* Header with highest z-index */}
      <header className="main-header">
        <span className="logo">🚆 DwindleTravels</span>
        <div className="profile-section">
          <button 
            className="login-signup-btn"
            onClick={handleProfileClick}
            disabled={profileLoading}
          >
            {profileLoading ? (
              <>
                <span className="loading-spinner">⏳</span>
                Loading...
              </>
            ) : (
              <>
                <span className="btn-icon">
                  {isAuthenticated() ? '👤' : '🔐'}
                </span>
                {isAuthenticated() ? username || 'Profile' : 'Login/Signup'}
              </>
            )}
          </button>
          
          {/* Profile Dropdown Menu with highest z-index */}
          {showProfileMenu && isAuthenticated() && (
            <div className="profile-dropdown" onClick={(e) => e.stopPropagation()}>
              <div className="profile-info">
                <div className="user-avatar">
                  👤
                </div>
                <div className="user-details">
                  <span className="username">👋 {username || 'User'}</span>
                  <span className="user-role">🏷️ {userRole || 'USER'}</span>
                </div>
              </div>
              <div className="profile-actions">
                <button 
                  className="profile-action-btn" 
                  onClick={handleViewProfile}
                >
                  <span className="action-icon">👁️</span>
                  View Profile
                </button>
                <button
                  className="profile-action-btn"
                  onClick={() => navigate('/my-bookings')}
                >
                  <span className="action-icon">📑</span>
                  My Bookings
                </button>
                <button className="logout-btn" onClick={handleLogout}>
                  <span className="action-icon">🚪</span>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="main-content">
        {/* Welcome Section */}
        <div className="welcome-section">
          <h1 className="welcome-title">
            🌟 Welcome to DwindleTravels
          </h1>
          <p className="welcome-subtitle">
            Your journey begins here! Book your train tickets with ease and comfort.
          </p>
        </div>

        <div className="booking-card">
          <div className="card-header">
            <h2 className="card-title">
              {activeTab === "book" ? "🎫 Book Your Journey" : "🔍 Track Your Booking"}
            </h2>
          </div>

          <div className="tab-group">
            <button
              className={`tab${activeTab === "book" ? " active" : ""}`}
              onClick={() => handleTabClick("book")}
            >
              <span className="tab-icon">🎫</span>
              Book Train Tickets
            </button>
            <button
              className={`tab${activeTab === "pnr" ? " active" : ""}`}
              onClick={() => handleTabClick("pnr")}
            >
              <span className="tab-icon">🔍</span>
              Check PNR Status
            </button>
          </div>
          
          {activeTab === "book" ? (
            <form className="input-form" onSubmit={handleSearch}>
              <div className="input-row">
                <div className="input-group">
                  <label>🏠 From</label>
                  <input
                    type="text"
                    className="input-text"
                    value={from}
                    onFocus={handleFromFocus}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFrom(e.target.value)}
                    style={{ color: from && from !== "Select City" ? "#111" : "#888" }}
                    placeholder="Enter departure city"
                  />
                </div>
                <div className="input-group">
                  <label>🎯 To</label>
                  <input
                    type="text"
                    className="input-text"
                    value={to}
                    onFocus={handleToFocus}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTo(e.target.value)}
                    style={{ color: to && to !== "Select City" ? "#111" : "#888" }}
                    placeholder="Enter destination city"
                  />
                </div>
                <div className="input-group">
                  <label>📅 Travel Date</label>
                  <input
                    type="date"
                    className="select-date-input input-text"
                    value={travelDate}
                    min={getTodayDate()}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTravelDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="search-btn-row">
                <button
                  type="submit"
                  className="search-btn"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading-spinner">🔄</span>
                      Searching...
                    </>
                  ) : (
                    <>
                      <span className="btn-icon">🔍</span>
                      SEARCH TRAINS
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form className="input-form" onSubmit={handlePnrSubmit}>
              <div className="input-row" style={{ justifyContent: "center" }}>
                <div className="input-group pnr-input-group">
                  <label>🎫 Booking Reference No</label>
                  <input
                    type="text"
                    className="input-text pnr-input"
                    value={pnr}
                    onFocus={handlePnrFocus}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPnr(e.target.value)}
                    style={{ color: pnr && pnr !== "Enter Booking Reference No" ? "#111" : "#888" }}
                    placeholder="Enter your booking reference"
                  />
                </div>
              </div>
              <div className="search-btn-row">
                <button type="submit" className="search-btn pnr-btn">
                  <span className="btn-icon">🔍</span>
                  Check Status
                </button>
              </div>
            </form>
          )}

          <div className="features-section">
            <div className="feature-item">
              <span className="feature-icon">✅</span>
              <span className="feature-text">Instant Booking</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🔒</span>
              <span className="feature-text">Secure Payment</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📱</span>
              <span className="feature-text">Mobile Tickets</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <span className="feature-text">Quick Refunds</span>
            </div>
          </div>

          <div className="footer-inline">
            <div className="footer-item">
              <span className="footer-icon">🚂</span>
              <span>Train Ticket Booking</span>
            </div>
            <div className="footer-item">
              <span className="footer-icon">🏛️</span>
              <span>IRCTC Authorized e-ticketing</span>
            </div>
          </div>
        </div>

        {/* Statistics Section */}
        <div className="stats-section">
          <div className="stat-card">
            <div className="stat-number">50K+</div>
            <div className="stat-label">Happy Customers</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">1M+</div>
            <div className="stat-label">Tickets Booked</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">500+</div>
            <div className="stat-label">Routes Available</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">24/7</div>
            <div className="stat-label">Customer Support</div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LandingPage;
