import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './ConfirmBookingWithConnections.css';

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

interface LocationState {
  selectedRoute?: Route;
  searchParams?: {
    from: string;
    to: string;
    travelDate: string;
  };
  userRole?: string;
  username?: string;
}

interface RouteBookingRequest {
  name: string;
  age: number;
  gender: string;
  noOfTickets: number;
  travelDate: string;
  source: string;
  destination: string;
  preferredDepartureTime: string;
  preferredArrivalTime: string;
  routeId: string;
}

interface BookingResponse {
  status: string;
  message: string;
  sessionId: string;
  sessionUrl: string;
  bookingId: number;
  bookingReference: string;
  trainIds: number[];
}

const ConfirmBookingWithConnections: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LocationState;

  const [name, setName] = useState<string>('');
  const [age, setAge] = useState<number>(21);
  const [gender, setGender] = useState<string>('MALE');
  const [noOfTickets, setNoOfTickets] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // Route and booking data
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [bookingData, setBookingData] = useState<RouteBookingRequest>({
    name: '',
    age: 21,
    gender: 'MALE',
    noOfTickets: 1,
    travelDate: '',
    source: '',
    destination: '',
    preferredDepartureTime: '',
    preferredArrivalTime: '',
    routeId: ''
  });

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/login');
      return;
    }

    // Get data from navigation state
    if (locationState?.selectedRoute) {
      const route = locationState.selectedRoute;
      setSelectedRoute(route);
      
      // Set booking data from route and search params
      setBookingData(prev => ({
        ...prev,
        routeId: route.routeId,
        source: locationState.searchParams?.from || route.trains[0]?.source || '',
        destination: locationState.searchParams?.to || route.trains[route.trains.length - 1]?.destination || '',
        travelDate: locationState.searchParams?.travelDate || route.trains[0]?.travelDate || '',
        preferredDepartureTime: route.trains[0]?.departureTime || '',
        preferredArrivalTime: route.trains[route.trains.length - 1]?.arrivalTime || ''
      }));
    } else {
      // If no route data, redirect back
      navigate('/trains');
    }
  }, [navigate, locationState]);

  const calculateTotal = (): number => {
    return selectedRoute ? selectedRoute.totalPrice * noOfTickets : 0;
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

  const handleBookNow = async () => {
    if (!name.trim()) {
      alert('Please enter your name');
      return;
    }

    if (!selectedRoute) {
      alert('Route information not available. Please go back and select a route again.');
      return;
    }

    // Validation for required fields
    if (!bookingData.source || !bookingData.destination || !bookingData.travelDate) {
      alert('Route information is incomplete. Please go back and select a route again.');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const routeBookingPayload: RouteBookingRequest = {
        name: name,
        age: age,
        gender: gender,
        noOfTickets: noOfTickets,
        travelDate: bookingData.travelDate,
        source: bookingData.source,
        destination: bookingData.destination,
        preferredDepartureTime: bookingData.preferredDepartureTime,
        preferredArrivalTime: bookingData.preferredArrivalTime,
        routeId: bookingData.routeId
      };

      console.log('Route booking payload:', routeBookingPayload); // Debug log

      // UPDATED URL AND PROPER TOKEN AUTHENTICATION
      const response = await axios.post<BookingResponse>(
        'http://localhost:8787/booking/user/book/route',
        routeBookingPayload,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.status === 200 && response.data) {
        const { sessionId, sessionUrl, bookingId, bookingReference } = response.data;
        
        // Store session information and booking details
        localStorage.setItem('sessionId', sessionId);
        localStorage.setItem('sessionUrl', sessionUrl);
        localStorage.setItem('bookingId', bookingId.toString());
        localStorage.setItem('bookingReference', bookingReference);
        
        // Store passenger details for success page
        localStorage.setItem('passengerName', name);
        localStorage.setItem('passengerAge', age.toString());
        localStorage.setItem('passengerGender', gender);
        localStorage.setItem('numberOfTickets', noOfTickets.toString());
        localStorage.setItem('totalAmount', calculateTotal().toString());
        localStorage.setItem('bookingSource', bookingData.source);
        localStorage.setItem('bookingDestination', bookingData.destination);
        localStorage.setItem('bookingTravelDate', bookingData.travelDate);
        localStorage.setItem('bookingDepartureTime', bookingData.preferredDepartureTime);
        localStorage.setItem('bookingArrivalTime', bookingData.preferredArrivalTime);
        
        // Store route-specific information
        localStorage.setItem('isRouteBooking', 'true');
        localStorage.setItem('routeDescription', selectedRoute.routeDescription);
        localStorage.setItem('totalStops', selectedRoute.totalStops.toString());
        
        // Redirect to Stripe payment
        window.location.href = sessionUrl;
      }

    } catch (error: any) {
      console.error('Route booking failed:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('authToken');
        navigate('/login');
      } else {
        const errorMessage = error.response?.data?.message || 'Route booking failed. Please try again.';
        alert(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  if (!selectedRoute) {
    return (
      <div className="confirm-booking-root">
        <div className="bg-image"></div>
        <div className="loading-container">
          <div className="loading-spinner">⏳</div>
          <h2>Loading route information...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="confirm-booking-root">
      <div className="bg-image"></div>
      <header className="main-header">
        <span className="logo">🚆 DwindleTravels</span>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </header>

      <div className="booking-container">
        <div className="booking-card route-booking-card">
          <div className="booking-header">
            <h2>🎫 Confirm Your Route Booking</h2>
            <div className="route-badge">
              <span className="route-type-badge">{selectedRoute.routeType}</span>
            </div>
          </div>
          
          <div className="card-content">
            {/* Route Overview */}
            <div className="journey-summary route-summary">
              <div className="section-header">
                <h3>🗺️ Route Details</h3>
              </div>
              <div className="journey-info">
                <div className="route-section">
                  <span className="route">{selectedRoute.routeDescription}</span>
                  <span className="date">📅 {formatDate(bookingData.travelDate)}</span>
                </div>
                <div className="route-stats">
                  <div className="stat-item">
                    <div className="stat-icon">⏱️</div>
                    <div className="stat-content">
                      <span className="stat-label">Total Duration</span>
                      <span className="stat-value">{formatDuration(selectedRoute.totalTravelTime)}</span>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon">🛑</div>
                    <div className="stat-content">
                      <span className="stat-label">Stops</span>
                      <span className="stat-value">{selectedRoute.totalStops}</span>
                    </div>
                  </div>
                  <div className="stat-item">
                    <div className="stat-icon">🔄</div>
                    <div className="stat-content">
                      <span className="stat-label">Route Type</span>
                      <span className="stat-value">{selectedRoute.routeType}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Trains in Route */}
            <div className="trains-detail">
              <div className="section-header">
                <h3>🚂 Trains in This Route</h3>
              </div>
              <div className="route-trains-list">
                {selectedRoute.trains.map((train, index) => (
                  <div key={train.trainID} className="route-train-detail">
                    <div className="train-header">
                      <div className="train-info">
                        <h4>🚄 {train.trainName}</h4>
                        <span className="train-id">#{train.trainID}</span>
                      </div>
                      <div className="train-price-tag">
                        <span className="train-price">💰 ₹{train.prices}</span>
                        <span className="seats-available">🪑 {train.ticketAvailability} seats</span>
                      </div>
                    </div>
                    <div className="train-journey">
                      <div className="journey-point departure-point">
                        <div className="point-icon">🏁</div>
                        <div className="point-details">
                          <span className="location">{train.source}</span>
                          <span className="time">🕐 {formatTime(train.departureTime)}</span>
                          <span className="date">📅 {formatDate(train.travelDate)}</span>
                        </div>
                      </div>
                      <div className="journey-line">
                        <div className="line-connector"></div>
                        <span className="duration">⏰ {formatDuration(train.travelHours)}</span>
                      </div>
                      <div className="journey-point arrival-point">
                        <div className="point-icon">🏁</div>
                        <div className="point-details">
                          <span className="location">{train.destination}</span>
                          <span className="time">🕐 {formatTime(train.arrivalTime)}</span>
                          <span className="date">📅 {formatDate(train.travelDate)}</span>
                        </div>
                      </div>
                    </div>
                    {index < selectedRoute.trains.length - 1 && (
                      <div className="connection-info">
                        <div className="connection-badge">
                          <span>🔄 Transfer at {train.destination}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="form-and-summary">
              {/* Passenger Details Form */}
              <div className="passenger-details">
                <div className="section-header">
                  <h3>👤 Passenger Details</h3>
                </div>
                <form className="booking-form">
                  <div className="form-group">
                    <label>🏷️ Full Name *</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>🎂 Age *</label>
                      <input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(Number(e.target.value))}
                        min="1"
                        max="120"
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>👥 Gender *</label>
                      <select 
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        required
                      >
                        <option value="MALE">👨 Male</option>
                        <option value="FEMALE">👩 Female</option>
                        <option value="OTHER">🧑 Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>🎫 Number of Tickets *</label>
                    <input
                      type="number"
                      value={noOfTickets}
                      onChange={(e) => setNoOfTickets(Number(e.target.value))}
                      min="1"
                      max="6"
                      required
                    />
                  </div>
                </form>
              </div>

              {/* Price Summary */}
              <div className="price-summary route-price-summary">
                <div className="section-header">
                  <h3>💳 Route Price Summary</h3>
                </div>
                <div className="price-breakdown">
                  <div className="price-row">
                    <span>💰 Route Price (per person)</span>
                    <span>₹{selectedRoute.totalPrice}</span>
                  </div>
                  <div className="price-row">
                    <span>🎫 Number of Tickets</span>
                    <span>{noOfTickets}</span>
                  </div>
                  <div className="price-row total">
                    <span>💸 Total Amount</span>
                    <span>₹{calculateTotal()}</span>
                  </div>
                </div>

                <div className="route-summary-info">
                  <h4>📋 Route Summary</h4>
                  <div className="summary-details">
                    <p><strong>🗺️ Route:</strong> {selectedRoute.routeDescription}</p>
                    <p><strong>⏱️ Total Duration:</strong> {formatDuration(selectedRoute.totalTravelTime)}</p>
                    <p><strong>🔄 Connections:</strong> {selectedRoute.totalStops}</p>
                    <p><strong>🚂 Total Trains:</strong> {selectedRoute.trains.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Book Now Button */}
            <div className="booking-action-section">
              <button 
                className="book-now-btn route-book-btn"
                onClick={handleBookNow}
                disabled={loading || !name.trim() || !selectedRoute.bookable}
              >
                {loading ? (
                  <>
                    <span className="spinner">⏳</span>
                    Processing...
                  </>
                ) : (
                  <>
                    <span className="btn-icon">🎫</span>
                    Book Route - ₹{calculateTotal()}
                  </>
                )}
              </button>

              {!selectedRoute.bookable && (
                <div className="booking-warning">
                  <p>⚠️ This route is currently not available for booking.</p>
                </div>
              )}

              <div className="booking-info">
                <p>✅ Secure payment via Stripe</p>
                <p>🔒 Your payment information is protected</p>
                <p>📧 Confirmation will be sent to your email</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmBookingWithConnections;
