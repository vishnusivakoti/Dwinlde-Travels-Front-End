import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './PaymentSuccess.css';

interface BookingInfo {
  bookingId: string;
  bookingReference: string;
  sessionId: string;
  passengerName: string;
  passengerAge: string;
  passengerGender: string;
  source: string;
  destination: string;
  travelDate: string;
  departureTime: string;
  arrivalTime: string;
  noOfTickets: number;
  totalAmount: number;
  paymentStatus: string;
}

const PaymentSuccess: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [bookingInfo, setBookingInfo] = useState<BookingInfo | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const sessionId = searchParams.get('sessionId');
    
    if (sessionId) {
      // Get booking information from localStorage
      const storedBookingId = localStorage.getItem('bookingId');
      const storedBookingRef = localStorage.getItem('bookingReference');
      const passengerName = localStorage.getItem('passengerName');
      const passengerAge = localStorage.getItem('passengerAge');
      const passengerGender = localStorage.getItem('passengerGender');
      const numberOfTickets = localStorage.getItem('numberOfTickets');
      const totalAmount = localStorage.getItem('totalAmount');
      const source = localStorage.getItem('bookingSource');
      const destination = localStorage.getItem('bookingDestination');
      const travelDate = localStorage.getItem('bookingTravelDate');
      const departureTime = localStorage.getItem('bookingDepartureTime');
      const arrivalTime = localStorage.getItem('bookingArrivalTime');
      
      // Check if essential booking information is available
      if (storedBookingId && storedBookingRef && passengerName) {
        const bookingInfo: BookingInfo = {
          bookingId: storedBookingId,
          bookingReference: storedBookingRef,
          sessionId: sessionId,
          passengerName: passengerName,
          passengerAge: passengerAge || '',
          passengerGender: passengerGender || '',
          source: source || '',
          destination: destination || '',
          travelDate: travelDate || '',
          departureTime: departureTime || '',
          arrivalTime: arrivalTime || '',
          noOfTickets: parseInt(numberOfTickets || '0'),
          totalAmount: parseInt(totalAmount || '0'),
          paymentStatus: 'Completed'
        };

        setBookingInfo(bookingInfo);
        setLoading(false);
      } else {
        // If essential data is missing, set bookingInfo to null
        setBookingInfo(null);
        setLoading(false);
      }
    } else {
      // If no sessionId, redirect to home
      navigate('/');
    }
  }, [searchParams, navigate]);

  const handleGoHome = () => {
    // Clear booking-related localStorage items
    localStorage.removeItem('sessionId');
    localStorage.removeItem('sessionUrl');
    localStorage.removeItem('bookingId');
    localStorage.removeItem('bookingReference');
    localStorage.removeItem('passengerName');
    localStorage.removeItem('passengerAge');
    localStorage.removeItem('passengerGender');
    localStorage.removeItem('numberOfTickets');
    localStorage.removeItem('totalAmount');
    localStorage.removeItem('bookingSource');
    localStorage.removeItem('bookingDestination');
    localStorage.removeItem('bookingTravelDate');
    localStorage.removeItem('bookingDepartureTime');
    localStorage.removeItem('bookingArrivalTime');
    
    navigate('/');
  };

  const handlePrintTicket = () => {
    window.print();
  };

  const formatTime = (dateTimeString: string): string => {
    try {
      if (!dateTimeString) return '--:--';
      return new Date(dateTimeString).toLocaleTimeString([], {
        hour: '2-digit', 
        minute: '2-digit'
      });
    } catch (error) {
      return '--:--';
    }
  };

  const formatDate = (dateString: string): string => {
    try {
      if (!dateString) return 'Date not available';
      return new Date(dateString).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      return 'Date not available';
    }
  };

  if (loading) {
    return (
      <div className="success-root">
        <div className="bg-image"></div>
        <div className="loading-container">
          <h2>Processing your booking confirmation...</h2>
        </div>
      </div>
    );
  }

  if (!bookingInfo) {
    return (
      <div className="success-root">
        <div className="bg-image"></div>
        <div className="error-container">
          <h2>Booking information not found</h2>
          <p>Sorry, we couldn't retrieve your booking details. Please check your email for confirmation or contact support.</p>
          <button className="home-btn" onClick={handleGoHome}>
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="success-root">
      <div className="bg-image"></div>
      <header className="main-header">
        <span className="logo">DwindleTravels</span>
        <button className="home-btn-header" onClick={handleGoHome}>
          Home
        </button>
      </header>

      <div className="success-container">
        <div className="success-card">
          {/* Success Icon and Message */}
          <div className="success-header">
            <div className="success-icon">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2">
                <circle cx="12" cy="12" r="10"/>
                <path d="m9 12 2 2 4-4"/>
              </svg>
            </div>
            <h1>Payment Successful!</h1>
            <p>Your train ticket has been booked successfully</p>
          </div>

          {/* Booking Details */}
          <div className="booking-details">
            <h2>Booking Information</h2>
            
            <div className="details-grid">
              <div className="detail-section">
                <h3>Booking Details</h3>
                <div className="detail-row">
                  <span className="detail-label">Booking Reference:</span>
                  <span className="detail-value booking-ref">
                    {bookingInfo.bookingReference || 'Not available'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Booking ID:</span>
                  <span className="detail-value">
                    {bookingInfo.bookingId || 'Not available'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Payment Status:</span>
                  <span className="detail-value status-success">{bookingInfo.paymentStatus}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Journey Details</h3>
                <div className="detail-row">
                  <span className="detail-label">Route:</span>
                  <span className="detail-value route-info">
                    {bookingInfo.source && bookingInfo.destination ? 
                      `${bookingInfo.source} → ${bookingInfo.destination}` : 
                      'Route not available'
                    }
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Travel Date:</span>
                  <span className="detail-value">
                    {formatDate(bookingInfo.travelDate)}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Departure Time:</span>
                  <span className="detail-value">{formatTime(bookingInfo.departureTime)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Arrival Time:</span>
                  <span className="detail-value">{formatTime(bookingInfo.arrivalTime)}</span>
                </div>
              </div>

              <div className="detail-section">
                <h3>Passenger & Payment</h3>
                <div className="detail-row">
                  <span className="detail-label">Passenger Name:</span>
                  <span className="detail-value">
                    {bookingInfo.passengerName || 'Not available'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Age:</span>
                  <span className="detail-value">
                    {bookingInfo.passengerAge ? `${bookingInfo.passengerAge} years` : 'Not available'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Gender:</span>
                  <span className="detail-value">
                    {bookingInfo.passengerGender || 'Not available'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Number of Tickets:</span>
                  <span className="detail-value">
                    {bookingInfo.noOfTickets || 'Not available'}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Total Amount:</span>
                  <span className="detail-value total-amount">
                    {bookingInfo.totalAmount ? `₹${bookingInfo.totalAmount}` : 'Amount not available'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button className="print-btn" onClick={handlePrintTicket}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6,9 6,2 18,2 18,9"/>
                <path d="M6,18H4a2,2,0,0,1-2-2V11a2,2,0,0,1,2,2H20a2,2,0,0,1,2,2v5a2,2,0,0,1-2,2H18"/>
                <rect x="6" y="14" width="12" height="8"/>
              </svg>
              Print Ticket
            </button>
            <button className="home-btn" onClick={handleGoHome}>
              Back to Home
            </button>
          </div>

          {/* Important Notice */}
          <div className="notice-section">
            <h4>Important Notice:</h4>
            <ul>
              <li>Please carry a valid photo ID during your journey</li>
              <li>Arrive at the station at least 30 minutes before departure</li>
              <li>Your booking reference number is required for any queries</li>
              <li>Cancellation charges may apply as per railway rules</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
