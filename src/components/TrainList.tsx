import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import "./TrainList.css";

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

interface Route {
  routeId: string;
  trains: Train[];
  totalPrice: number;
  totalTravelTime: number;
  totalStops: number;
  routeType: string;
  routeDescription: string;
  bookable: boolean;
}

interface SearchParams {
  from: string;
  to: string;
  travelDate: string;
}

interface LocationState {
  trains?: Train[];
  error?: string;
  searchParams?: SearchParams;
}

const TrainList: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  const locationState = location.state as LocationState;
  const trains: Train[] = locationState?.trains || [];
  const error: string = locationState?.error || "";
  const searchParams: SearchParams = locationState?.searchParams || {
    from: "Unknown",
    to: "Unknown", 
    travelDate: ""
  };

  // User state
  const [userRole, setUserRole] = useState<string>("");
  const [username, setUsername] = useState<string>("");
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  // Advanced search state
  const [showAdvancedRoutes, setShowAdvancedRoutes] = useState<boolean>(false);
  const [advancedRoutes, setAdvancedRoutes] = useState<Route[]>([]);
  const [advancedLoading, setAdvancedLoading] = useState<boolean>(false);

  const handleBackClick = (): void => {
    navigate(-1);
  };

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
      setLoading(true);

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
      setLoading(false);
    }
  };

  // Logout function
  const handleLogout = (): void => {
    localStorage.clear();
    setUserRole("");
    setUsername("");
    setShowProfileMenu(false);
    navigate('/', { replace: true });
  };

  // Handle profile button click
  const handleProfileClick = (): void => {
    if (isAuthenticated()) {
      setShowProfileMenu(!showProfileMenu);
    } else {
      navigate('/login');
    }
  };

  // UPDATED: Handle booking click with price information
  const handleBookClick = (trainId: number): void => {
    if (!isAuthenticated()) {
      localStorage.setItem('redirectAfterLogin', location.pathname);
      localStorage.setItem('selectedTrainId', trainId.toString());
      
      navigate('/login', { 
        state: { 
          from: location,
          trainId: trainId,
          returnTo: '/trains'
        }
      });
      return;
    }

    const selectedTrain = trains.find(train => train.trainID === trainId);
    
    if (!selectedTrain) {
      alert('Selected train not found. Please try again.');
      return;
    }

    // Navigate with complete train information including price
    navigate('/confirm-booking', {
      state: {
        trainId: trainId,
        selectedTrain: {
          ...selectedTrain,
          price: selectedTrain.prices || 0, // Explicitly include price
          trainID: selectedTrain.trainID,
          trainName: selectedTrain.trainName,
          source: selectedTrain.source,
          destination: selectedTrain.destination,
          travelDate: selectedTrain.travelDate,
          departureTime: selectedTrain.departureTime,
          arrivalTime: selectedTrain.arrivalTime,
          travelHours: selectedTrain.travelHours,
          ticketAvailability: selectedTrain.ticketAvailability
        },
        searchParams: searchParams,
        userRole: userRole,
        username: username
      }
    });

    console.log('Navigating to booking with train price:', selectedTrain.prices); // Debug log
  };

  // UPDATED: Handle route booking with complete route information
  const handleRouteBookClick = (route: Route): void => {
    if (!isAuthenticated()) {
      localStorage.setItem('redirectAfterLogin', location.pathname);
      localStorage.setItem('selectedRouteId', route.routeId);
      
      navigate('/login', { 
        state: { 
          from: location,
          routeId: route.routeId,
          returnTo: '/trains'
        }
      });
      return;
    }

    // Store route ID and navigate to ConfirmBookingWithConnections
    localStorage.setItem('selectedRouteId', route.routeId);
    
    // Navigate to route booking page with complete route information
    navigate('/confirm-booking-connections', {
      state: {
        selectedRoute: {
          routeId: route.routeId,
          trains: route.trains,
          totalPrice: route.totalPrice,
          totalTravelTime: route.totalTravelTime,
          totalStops: route.totalStops,
          routeType: route.routeType,
          routeDescription: route.routeDescription,
          bookable: route.bookable
        },
        searchParams: searchParams,
        userRole: userRole,
        username: username
      }
    });

    console.log('Navigating to route booking with:', {
      routeId: route.routeId,
      totalPrice: route.totalPrice,
      searchParams
    });
  };

  // Advanced Options - Fetch connecting routes
  const handleAdvancedOptions = async (): Promise<void> => {
    if (showAdvancedRoutes) {
      setShowAdvancedRoutes(false);
      return;
    }

    setAdvancedLoading(true);
    
    try {
      // Construct the GET URL with query parameters
      const apiUrl = `http://localhost:8787/booking/user/routes/search`;
      const queryParams = new URLSearchParams({
        source: searchParams.from,
        destination: searchParams.to,
        travelDate: searchParams.travelDate
      });
      
      const fullUrl = `${apiUrl}?${queryParams.toString()}`;
      
      console.log('Fetching advanced routes from:', fullUrl); // Debug log
      
      const response = await axios.get<Route[]>(fullUrl);

      if (response.status === 200 && response.data) {
        console.log('Advanced routes response:', response.data); // Debug log
        setAdvancedRoutes(response.data);
        setShowAdvancedRoutes(true);
      }
    } catch (error) {
      console.error('Advanced search failed:', error);
      if (axios.isAxiosError(error)) {
        console.error('Error response:', error.response?.data);
        console.error('Error status:', error.response?.status);
      }
      alert('Failed to fetch connecting routes. Please try again.');
    } finally {
      setAdvancedLoading(false);
    }
  };

  const formatTime = (dateTimeString: string): string => {
    try {
      return new Date(dateTimeString).toLocaleTimeString([], {
        hour: '2-digit', 
        minute: '2-digit'
      });
    } catch (error) {
      return "Invalid Time";
    }
  };

  const formatDate = (dateString: string): string => {
    try {
      if (!dateString) return "No Date";
      return new Date(dateString).toLocaleDateString();
    } catch (error) {
      return "Invalid Date";
    }
  };

  const formatDuration = (hours: number): string => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return minutes > 0 ? `${wholeHours}h ${minutes}m` : `${wholeHours}h`;
  };

  const handleLoginSignupClick = (): void => {
    navigate('/login');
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
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showProfileMenu && !target.closest('.profile-section')) {
        setShowProfileMenu(false);
      }
    };

    if (showProfileMenu) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showProfileMenu]);

  if (!locationState) {
    return (
      <div className="trainlist-root">
        <div className="bg-image"></div>
        <header className="main-header">
          <span className="logo">DwindleTravels</span>
          <button className="login-signup-btn" onClick={handleLoginSignupClick}>
            Login/Signup
          </button>
        </header>
        <div className="content-container">
          <div className="no-trains-card">
            <div className="error-message">No search data found. Please search again.</div>
            <button className="retry-btn" onClick={handleBackClick}>
              Go Back to Search
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="trainlist-root">
      <div className="bg-image"></div>
      
      {/* Header */}
      <header className="main-header">
        <span className="logo">DwindleTravels</span>
        <div className="profile-section">
          <button 
            className="login-signup-btn" 
            onClick={(e) => {
              e.stopPropagation();
              handleProfileClick();
            }}
            disabled={loading}
          >
            {loading ? 'Loading...' : (isAuthenticated() ? username || 'Profile' : 'Login/Signup')}
          </button>
          
          {/* Profile Dropdown Menu */}
          {showProfileMenu && isAuthenticated() && (
            <div className="profile-dropdown" onClick={(e) => e.stopPropagation()}>
              <div className="profile-info">
                <div className="user-details">
                  <span className="username">{username || 'User'}</span>
                  <span className="user-role">{userRole || 'USER'}</span>
                </div>
              </div>
              <div className="profile-actions">
                <button 
                  className="profile-action-btn" 
                  onClick={() => {
                    console.log('View Profile clicked');
                    setShowProfileMenu(false);
                  }}
                >
                  View Profile
                </button>
                <button 
                  className="profile-action-btn" 
                  onClick={() => {
                    console.log('My Bookings clicked');
                    setShowProfileMenu(false);
                  }}
                >
                  My Bookings
                </button>
                <button className="logout-btn" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Content directly after header */}
      <div className="content-container">
        {/* Search Summary */}
        <div className="search-summary">
          <button className="back-btn" onClick={handleBackClick}>
            ← Back
          </button>
          <div className="search-info">
            <span className="route">
              {searchParams.from || "Unknown"} → {searchParams.to || "Unknown"}
            </span>
            <span className="date">
              {searchParams.travelDate ? formatDate(searchParams.travelDate) : 'No Date Selected'}
            </span>
          </div>
        </div>

        {/* Direct Train Results */}
        {trains && trains.length > 0 ? (
          <div className="trains-list">
            {trains.map((train: Train) => (
              <div className="train-card-horizontal" key={train.trainID}>
                <div className="train-basic-info">
                  <div className="train-name-section">
                    <h3 className="train-name">{train.trainName || "Unknown Train"}</h3>
                    <span className="train-id">#{train.trainID}</span>
                  </div>
                  <div className="train-route-info">
                    <span className="route-text">
                      {train.source || "Unknown"} → {train.destination || "Unknown"}
                    </span>
                    <span className="travel-date">
                      {formatDate(train.travelDate)}
                    </span>
                  </div>
                </div>

                <div className="train-timing-info">
                  <div className="time-section">
                    <div className="departure">
                      <strong>Departure</strong>
                      <span>{formatTime(train.departureTime)}</span>
                    </div>
                    <div className="duration">
                      <strong>Duration</strong>
                      <span>{train.travelHours || 0}h</span>
                    </div>
                    <div className="arrival">
                      <strong>Arrival</strong>
                      <span>{formatTime(train.arrivalTime)}</span>
                    </div>
                  </div>
                </div>

                <div className="train-booking-info">
                  <div className="price-availability">
                    <span className="price">₹{train.prices || 0}</span>
                    <span 
                      className={`availability ${
                        train.ticketAvailability > 0 ? "available" : "soldout"
                      }`}
                    >
                      {train.ticketAvailability > 0 
                        ? `${train.ticketAvailability} seats` 
                        : "Sold Out"
                      }
                    </span>
                  </div>
                  <button 
                    className="book-btn-horizontal"
                    onClick={() => handleBookClick(train.trainID)}
                    disabled={train.ticketAvailability === 0}
                  >
                    {isAuthenticated() ? 'Book Now' : 'Login to Book'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="no-trains-card">
            <div className="error-message">{error}</div>
            <button className="retry-btn" onClick={handleBackClick}>
              Try Again
            </button>
          </div>
        ) : (
          <div className="no-trains-card">
            <div className="no-trains-message">
              There are no direct trains or ticket availability for "{searchParams.from || "Unknown"}" to "{searchParams.to || "Unknown"}".
            </div>
            <button 
              className="advanced-options-btn" 
              onClick={handleAdvancedOptions}
              disabled={advancedLoading}
            >
              {advancedLoading ? 'Loading...' : showAdvancedRoutes ? 'Hide Advanced Options' : 'Show Advanced Options'}
            </button>
          </div>
        )}

        {/* Advanced Routes Section */}
        {showAdvancedRoutes && advancedRoutes.length > 0 && (
          <div className="advanced-routes-section">
            <h2 className="advanced-routes-title">Connecting Train Routes</h2>
            <div className="routes-list">
              {advancedRoutes.map((route: Route, index: number) => (
                <div className="route-card" key={index}>
                  <div className="route-header">
                    <div className="route-info">
                      <h3 className="route-description">{route.routeDescription}</h3>
                      <div className="route-details">
                        <span className="route-type">{route.routeType}</span>
                        <span className="total-stops">{route.totalStops} Stop{route.totalStops !== 1 ? 's' : ''}</span>
                        <span className="total-duration">{formatDuration(route.totalTravelTime)}</span>
                      </div>
                    </div>
                    <div className="route-pricing">
                      <span className="total-price">₹{route.totalPrice}</span>
                      <span className={`bookable-status ${route.bookable ? 'available' : 'unavailable'}`}>
                        {route.bookable ? 'Available' : 'Not Available'}
                      </span>
                    </div>
                  </div>

                  <div className="trains-in-route">
                    {route.trains.map((train: Train, trainIndex: number) => (
                      <div key={train.trainID} className="route-train-card">
                        <div className="route-train-info">
                          <div className="route-train-header">
                            <h4 className="route-train-name">{train.trainName}</h4>
                            <span className="route-train-id">#{train.trainID}</span>
                          </div>
                          <div className="route-train-route">
                            {train.source} → {train.destination}
                          </div>
                          <div className="route-train-date">
                            {formatDate(train.travelDate)}
                          </div>
                        </div>

                        <div className="route-train-timing">
                          <div className="route-time-item">
                            <span className="route-time-label">Departure</span>
                            <span className="route-time-value">{formatTime(train.departureTime)}</span>
                          </div>
                          <div className="route-duration-line">
                            <span className="route-duration-text">{formatDuration(train.travelHours)}</span>
                          </div>
                          <div className="route-time-item">
                            <span className="route-time-label">Arrival</span>
                            <span className="route-time-value">{formatTime(train.arrivalTime)}</span>
                          </div>
                        </div>

                        <div className="route-train-pricing">
                          <span className="route-train-price">₹{train.prices}</span>
                          <span className="route-train-availability">
                            {train.ticketAvailability} seats
                          </span>
                        </div>

                        {trainIndex < route.trains.length - 1 && (
                          <div className="transfer-indicator">
                            <div className="transfer-line"></div>
                            <span className="transfer-text">Transfer</span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="route-book-section">
                    <button 
                      className="route-book-btn"
                      onClick={() => handleRouteBookClick(route)}
                      disabled={!route.bookable}
                    >
                      {isAuthenticated() 
                        ? (route.bookable ? `Book Route - ₹${route.totalPrice}` : 'Not Bookable')
                        : 'Login to Book'
                      }
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Show message if no advanced routes found */}
        {showAdvancedRoutes && advancedRoutes.length === 0 && (
          <div className="advanced-routes-section">
            <div className="no-routes-message">
              <h3>No connecting routes found</h3>
              <p>Unfortunately, there are no connecting train routes available for your selected journey.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrainList;
