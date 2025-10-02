import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import './App.css';

// API base URL - use relative URL in production
const API_BASE = process.env.NODE_ENV === 'production' 
  ? '/api' 
  : 'http://localhost:4000/api';

// Components
const Home = () => {
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await axios.get(`${API_BASE}/states`);
        setStates(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching states:', err);
        setError('Failed to load states. Please try again later.');
        setLoading(false);
      }
    };

    fetchStates();
  }, []);

  if (loading) return <div className="loading">Loading states...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="home-container">
      <motion.h1 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="title"
      >
        MGNREGA Dashboard
      </motion.h1>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="subtitle"
      >
        Select a state to view district-wise MGNREGA performance data
      </motion.p>
      
      <motion.div 
        className="states-grid"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
      >
        {states.map((state) => (
          <motion.div 
            key={state.state_code}
            className="state-card"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Link to={`/districts/${state.state_name}`}>
              {state.state_name}
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

const App = () => {
  return (
    <div className="app">
      <header className="header">
        <Link to="/" className="logo">MGNREGA Dashboard</Link>
        <nav>
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
        </nav>
      </header>
      
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/districts/:state" element={<div>Districts Page (To be implemented)</div>} />
          <Route path="/district/:id" element={<div>District Details (To be implemented)</div>} />
          <Route path="/about" element={<div>About MGNREGA (To be implemented)</div>} />
          <Route path="*" element={<div>Page not found</div>} />
        </Routes>
      </main>
      
      <footer className="footer">
        <p>© {new Date().getFullYear()} MGNREGA Dashboard</p>
      </footer>
    </div>
  );
};

export default App;