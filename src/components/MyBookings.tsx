import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MyBookings.css";
import { useNavigate } from "react-router-dom";

interface Booking {
  bookingId: number;
  bookingReference: string;
  passengerName: string;
  age: number;
  gender: string;
  numberOfTickets: number;
  travelDate: string;
  source: string;
  destination: string;
  totalAmount: number;
  bookingStatus: string;
  bookingDateTime: string;
  routeDescription: string;
  routeType: string;
  username: string | null;
  actualDepartureTime: string | null;
  actualArrivalTime: string | null;
  preferredDepartureTime: string;
  preferredArrivalTime: string;
  routeId: string | null;
  trainIds: number[];
  isPaid: boolean | null;
  cancelled: boolean;
  routeTypeDisplay: string;
  bookingStatusDisplay: string;
  pending: boolean;
  confirmed: boolean;
  paymentCompleted: boolean;
  formattedBookingReference: string;
}

const MyBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const res = await axios.get(
          "http://localhost:8787/booking/user/my-bookings",
          config
        );
        setBookings(res.data);
        setError("");
      } catch (err) {
        setError("Could not fetch bookings.");
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId: number) => {
    // Implement cancel API call here if available
    alert(`Cancel ticket for Booking ID: ${bookingId}`);
  };

  return (
    <div className="my-bookings-root">
      <div className="my-bookings-header">
        <button className="back-btn" onClick={() => navigate("/")}>← Back to Home</button>
        <h1>My Bookings</h1>
      </div>
      <div className="my-bookings-container">
        {loading ? (
          <div className="bookings-loader">Loading bookings...</div>
        ) : error ? (
          <div className="bookings-error">{error}</div>
        ) : bookings.length === 0 ? (
          <div className="bookings-empty">No bookings found.</div>
        ) : (
          bookings.map((b) => (
            <div key={b.bookingId} className={`booking-card ${b.bookingStatus === "CONFIRMED" ? "confirmed" : b.bookingStatus === "PENDING" ? "pending" : "cancelled"}`}>
              <div className="booking-card-header">
                <span className="booking-status-icon">
                  {b.bookingStatus === "CONFIRMED" ? "✅" : b.bookingStatus === "PENDING" ? "⏳" : "❌"}
                </span>
                <h2>{b.formattedBookingReference}</h2>
              </div>
              <p><strong>Passenger:</strong> {b.passengerName} ({b.gender}, Age: {b.age})</p>
              <p><strong>Source:</strong> {b.source} &nbsp; <strong>Destination:</strong> {b.destination}</p>
              <p><strong>Travel Date:</strong> {b.travelDate}</p>
              <p><strong>Route:</strong> {b.routeDescription}</p>
              <p><strong>Tickets:</strong> {b.numberOfTickets}</p>
              <p><strong>Total Amount:</strong> ₹{b.totalAmount}</p>
              <p><strong>Status:</strong> <span>{b.bookingStatusDisplay}</span></p>
              <p><strong>Booking Date:</strong> {b.bookingDateTime}</p>
              <p><strong>Route Type:</strong> {b.routeTypeDisplay}</p>
              <button
                className="cancel-btn"
                disabled={b.bookingStatus !== "CONFIRMED"}
                onClick={() => handleCancel(b.bookingId)}
              >
                Cancel Ticket
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyBookings;