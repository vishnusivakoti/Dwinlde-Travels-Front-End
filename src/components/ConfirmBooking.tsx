import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import './ConfirmBooking.css';

interface LocationState {
  trainId?: number;
  selectedTrain?: {
    trainID: number;
    trainName: string;
    price: number;
    prices: number;
    departureTime: string;
    arrivalTime: string;
    source: string;
    destination: string;
    travelDate: string;
    // ... other train properties
  };
  searchParams?: any;
  userRole?: string;
  username?: string;
}

interface BookingRequest {
  name: string;
  age: number;
  gender: string;
  noOfTickets: number;
  travelDate: string;
  source: string;
  destination: string;
  preferredDepartureTime: string;
  preferredArrivalTime: string;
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

const ConfirmBooking: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LocationState;

  const [name, setName] = useState<string>('');
  const [age, setAge] = useState<number>(18);
  const [gender, setGender] = useState<string>('MALE');
  const [noOfTickets, setNoOfTickets] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(false);

  // Get price from selected train - UPDATED TO USE BACKEND PRICE
  const [pricePerTicket, setPricePerTicket] = useState<number>(0);

  // Auto-filled fields from previous search/train selection
  const [bookingData, setBookingData] = useState<BookingRequest>({
    name: '',
    age: 18,
    gender: 'MALE',
    noOfTickets: 1,
    travelDate: '',
    source: '',
    destination: '',
    preferredDepartureTime: '',
    preferredArrivalTime: ''
  });

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('authToken');
    if (!token) {
      navigate('/login');
      return;
    }

    // Get data from navigation state
    if (locationState?.searchParams) {
      setBookingData(prev => ({
        ...prev,
        source: locationState.searchParams.from || '',
        destination: locationState.searchParams.to || '',
        travelDate: locationState.searchParams.travelDate || ''
      }));
    }

    if (locationState?.selectedTrain) {
      const train = locationState.selectedTrain;
      setBookingData(prev => ({
        ...prev,
        preferredDepartureTime: train.departureTime || '',
        preferredArrivalTime: train.arrivalTime || ''
      }));
      
      // Set price from selected train - UPDATED
      const trainPrice = train.price || train.prices || 0;
      setPricePerTicket(trainPrice);
      
      console.log('Selected train price:', trainPrice); // Debug log
    }
  }, [navigate, locationState]);

  const calculateTotal = (): number => {
    return pricePerTicket * noOfTickets;
  };

  const handleBookNow = async () => {
    if (!name.trim()) {
      alert('Please enter your name');
      return;
    }

    // Validation for required fields
    if (!bookingData.source || !bookingData.destination) {
      alert('Source and destination are required');
      return;
    }

    if (!bookingData.travelDate) {
      alert('Travel date is required');
      return;
    }

    if (pricePerTicket === 0) {
      alert('Price information not available. Please go back and select a train again.');
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        navigate('/login');
        return;
      }

      const bookingPayload: BookingRequest = {
        name: name,
        age: age,
        gender: gender,
        noOfTickets: noOfTickets,
        travelDate: bookingData.travelDate,
        source: bookingData.source,
        destination: bookingData.destination,
        preferredDepartureTime: bookingData.preferredDepartureTime,
        preferredArrivalTime: bookingData.preferredArrivalTime
      };

      const response = await axios.post<BookingResponse>(
        'http://localhost:8787/booking/user/book/direct',
        bookingPayload,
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
        
        // Store passenger details for success page - INCLUDE CALCULATED TOTAL
        localStorage.setItem('passengerName', name);
        localStorage.setItem('passengerAge', age.toString());
        localStorage.setItem('passengerGender', gender);
        localStorage.setItem('numberOfTickets', noOfTickets.toString());
        localStorage.setItem('totalAmount', calculateTotal().toString()); // Use calculated total
        localStorage.setItem('bookingSource', bookingData.source);
        localStorage.setItem('bookingDestination', bookingData.destination);
        localStorage.setItem('bookingTravelDate', bookingData.travelDate);
        localStorage.setItem('bookingDepartureTime', bookingData.preferredDepartureTime);
        localStorage.setItem('bookingArrivalTime', bookingData.preferredArrivalTime);
        
        // Redirect to Stripe payment
        window.location.href = sessionUrl;
      }

    } catch (error: any) {
      console.error('Booking failed:', error);
      if (error.response?.status === 401) {
        alert('Session expired. Please login again.');
        localStorage.removeItem('authToken');
        navigate('/login');
      } else {
        alert('Booking failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="confirm-booking-root">
      <div className="bg-image"></div>
      <header className="main-header">
        <span className="logo">DwindleTravels</span>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>
      </header>

      <div className="booking-container">
        <div className="booking-card">
          <h2>Confirm Your Booking</h2>
          
          <div className="card-content">
            {/* Journey Details */}
            <div className="journey-summary">
              <h3>Journey Details</h3>
              <div className="journey-info">
                <div className="route-section">
                  <span className="route">
                    {bookingData.source || 'Source'} → {bookingData.destination || 'Destination'}
                  </span>
                  <span className="date">
                    {bookingData.travelDate ? 
                      new Date(bookingData.travelDate).toLocaleDateString() : 
                      'Travel Date'
                    }
                  </span>
                </div>
                <div className="time-section">
                  <div className="time-item">
                    <span className="time-label">Departure</span>
                    <span className="time-value">
                      {bookingData.preferredDepartureTime ? 
                        new Date(bookingData.preferredDepartureTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}) : 
                        '--:--'
                      }
                    </span>
                  </div>
                  <div className="time-item">
                    <span className="time-label">Arrival</span>
                    <span className="time-value">
                      {bookingData.preferredArrivalTime ? 
                        new Date(bookingData.preferredArrivalTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}) : 
                        '--:--'
                      }
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-and-summary">
              {/* Passenger Details Form */}
              <div className="passenger-details">
                <h3>Passenger Details</h3>
                <form className="booking-form">
                  <div className="form-group">
                    <label>Full Name *</label>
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
                      <label>Age *</label>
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
                      <label>Gender *</label>
                      <select 
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        required
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Number of Tickets *</label>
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

              {/* Price Summary - UPDATED TO SHOW ACTUAL PRICES */}
              <div className="price-summary">
                <h3>Price Summary</h3>
                <div className="price-breakdown">
                  <div className="price-row">
                    <span>Base Price (per ticket)</span>
                    <span>₹{pricePerTicket}</span>
                  </div>
                  <div className="price-row">
                    <span>Number of Tickets</span>
                    <span>{noOfTickets}</span>
                  </div>
                  <div className="price-row total">
                    <span>Total Amount</span>
                    <span>₹{calculateTotal()}</span>
                  </div>
                </div>
                
                {/* Show selected train info if available */}
                {locationState?.selectedTrain && (
                  <div className="selected-train-info">
                    <h4>Selected Train</h4>
                    <p>{locationState.selectedTrain.trainName} (#{locationState.selectedTrain.trainID})</p>
                  </div>
                )}
              </div>
            </div>

            {/* Book Now Button - UPDATED VALIDATION */}
            <button 
              className="book-now-btn"
              onClick={handleBookNow}
              disabled={
                loading || 
                !name.trim() || 
                !bookingData.source || 
                !bookingData.destination || 
                !bookingData.travelDate ||
                pricePerTicket === 0
              }
            >
              {loading ? 'Processing...' : `Book Now - ₹${calculateTotal()}`}
            </button>
            
            {/* Show warning if no price */}
            {pricePerTicket === 0 && (
              <div className="price-warning">
                <p style={{color: 'red', textAlign: 'center'}}>
                  Price information not available. Please go back and select a train.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmBooking;
