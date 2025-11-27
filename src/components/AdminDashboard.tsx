import React, { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './AdminDashboard.css';

interface Train {
  trainID?: number;
  source: string;
  destination: string;
  travelDate: string;
  departureTime: string;
  travelHours: string | number;
  arrivalTime: string;
  prices: string | number;
  ticketAvailability: string | number;
  trainName: string;
}

const initialTrain: Train = {
  source: '',
  destination: '',
  travelDate: '',
  departureTime: '',
  travelHours: '',
  arrivalTime: '',
  prices: '',
  ticketAvailability: '',
  trainName: ''
};

const AdminDashboard: React.FC = () => {
  const [trains, setTrains] = useState<Train[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTrain, setEditTrain] = useState<Train>(initialTrain);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newTrain, setNewTrain] = useState<Train>(initialTrain);
  const [message, setMessage] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrains();
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('authToken');
    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };
  };

  const fetchTrains = async () => {
    try {
      const res = await axios.get<Train[]>('http://localhost:8787/train/getAllTrains', getAuthHeaders());
      setTrains(res.data);
    } catch (err) {
      setMessage('Failed to fetch trains');
    }
  };

  const handleEdit = (train: Train) => {
    setEditingId(train.trainID ?? null);
    setEditTrain({ ...train });
    setMessage('');
  };

  const handleEditChange = (e: ChangeEvent<HTMLInputElement>) => {
    setEditTrain({ ...editTrain, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (id: number | undefined) => {
    if (!id) return;
    try {
      await axios.put(`http://localhost:8787/train/updateById/${id}`, editTrain, getAuthHeaders());
      setMessage('Train updated successfully!');
      setEditingId(null);
      fetchTrains();
    } catch {
      setMessage('Update failed');
    }
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to delete this train?')) return;
    try {
      await axios.delete(`http://localhost:8787/train/deleteById/${id}`, getAuthHeaders());
      setMessage('Train deleted successfully!');
      fetchTrains();
    } catch {
      setMessage('Delete failed');
    }
  };

  const handleAddChange = (e: ChangeEvent<HTMLInputElement>) => {
    setNewTrain({ ...newTrain, [e.target.name]: e.target.value });
  };

  const handleAddTrain = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:8787/api/trains', newTrain, getAuthHeaders());
      setMessage('Train added successfully!');
      setShowAddForm(false);
      setNewTrain(initialTrain);
      fetchTrains();
    } catch {
      setMessage('Add failed');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="admin-dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>All Trains</h1>
        <button className="train-btn" onClick={handleLogout} style={{ marginLeft: 'auto' }}>
          Logout
        </button>
      </div>
      <div style={{ margin: '2rem 0 1rem 0', textAlign: 'center' }}>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="train-btn"
          style={{ marginBottom: '1rem' }}
        >
          {showAddForm ? 'Cancel' : 'Add New Train'}
        </button>
      </div>
      {message && <div className="message">{message}</div>}

      {showAddForm && (
        <form onSubmit={handleAddTrain} className="train-form">
          {Object.keys(initialTrain).map((key) => (
            <input
              key={key}
              name={key}
              className="train-input"
              placeholder={key}
              value={(newTrain as any)[key]}
              onChange={handleAddChange}
              required
            />
          ))}
          <button type="submit" className="train-btn">Add Train</button>
        </form>
      )}

      <div className="train-cards">
        {trains.map((train) => (
          <div key={train.trainID} className="train-card">
            {editingId === train.trainID ? (
              <div>
                {Object.keys(initialTrain).map((key) => (
                  <input
                    key={key}
                    name={key}
                    className="train-input"
                    value={(editTrain as any)[key]}
                    onChange={handleEditChange}
                  />
                ))}
                <button onClick={() => handleUpdate(train.trainID)} className="train-btn">Save</button>
                <button onClick={() => setEditingId(null)} className="train-btn">Cancel</button>
              </div>
            ) : (
              <div>
                <h3>{train.trainName}</h3>
                <p>From: {train.source} To: {train.destination}</p>
                <p>Date: {train.travelDate}</p>
                <p>Departure: {train.departureTime}</p>
                <p>Arrival: {train.arrivalTime}</p>
                <p>Duration: {train.travelHours} hrs</p>
                <p>Price: ₹{train.prices}</p>
                <p>Tickets: {train.ticketAvailability}</p>
                <button onClick={() => handleEdit(train)} className="train-btn">Update</button>
                <button onClick={() => handleDelete(train.trainID)} className="train-btn">Delete</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminDashboard;