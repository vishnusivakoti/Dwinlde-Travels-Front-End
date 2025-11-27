import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import "./PNRStatus.css";

interface BookingResponse {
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
  routeId: string;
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

const PNRStatus: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const bookingReference = location.state?.bookingReference;
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");
  const [data, setData] = useState<BookingResponse | null>(null);

  useEffect(() => {
    if (!bookingReference) {
      setError("No booking reference provided.");
      setLoading(false);
      return;
    }
    const fetchPNR = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        const res = await axios.get(
          `http://localhost:8787/booking/user/booking/reference/${bookingReference}`,
          config
        );
        setData(res.data);
        setError("");
      } catch (err) {
        setError("PNR not found or unauthorized.");
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchPNR();
  }, [bookingReference]);

  return (
    <div className="pnr-status-root">
      <div className="pnr-status-header">
        <button className="back-btn" onClick={() => navigate("/")}>← Back to Home</button>
      </div>
      <div className="pnr-status-container">
        {loading ? (
          <div className="pnr-loader">
            <div className="loader-animation"></div>
            <span>Fetching PNR Status...</span>
          </div>
        ) : error ? (
          <div className="pnr-error-card animate-fail">
            <span className="error-icon">❌</span>
            <h2>Booking Not Found</h2>
            <p>{error}</p>
          </div>
        ) : data ? (
          <div className={`pnr-success-card ${data.bookingStatus === "CONFIRMED" ? "animate-success" : "animate-fail"}`}>
            <span className="success-icon">{data.bookingStatus === "CONFIRMED" ? "✅" : "⚠️"}</span>
            <h2>Booking Reference: <span>{data.formattedBookingReference}</span></h2>
            <p><strong>Passenger:</strong> {data.passengerName} ({data.gender}, Age: {data.age})</p>
            <p><strong>Source:</strong> {data.source} &nbsp; <strong>Destination:</strong> {data.destination}</p>
            <p><strong>Travel Date:</strong> {data.travelDate}</p>
            <p><strong>Route:</strong> {data.routeDescription}</p>
            <p><strong>Tickets:</strong> {data.numberOfTickets}</p>
            <p><strong>Total Amount:</strong> ₹{data.totalAmount}</p>
            <p><strong>Status:</strong> <span>{data.bookingStatusDisplay}</span></p>
            <p><strong>Booking Date:</strong> {data.bookingDateTime}</p>
            <p><strong>Route Type:</strong> {data.routeTypeDisplay}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default PNRStatus;