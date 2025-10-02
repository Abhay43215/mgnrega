import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import './Home.css';

const Home = () => {
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState('');
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStates = async () => {
      try {
        setLoading(true);
        const response = await axios.get('http://localhost:4000/api/states');
        setStates(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load states. Please try again later.');
        setLoading(false);
      }
    };

    fetchStates();
  }, []);

  useEffect(() => {
    const fetchDistricts = async () => {
      if (!selectedState) return;
      
      try {
        setLoading(true);
        const response = await axios.get(`http://localhost:4000/api/districts/${selectedState}`);
        setDistricts(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load districts. Please try again later.');
        setLoading(false);
      }
    };

    fetchDistricts();
  }, [selectedState]);

  const handleStateChange = (e) => {
    setSelectedState(e.target.value);
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: 'spring',
        stiffness: 100
      }
    }
  };

  return (
    <motion.div 
      className="container home-container"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <motion.section className="hero" variants={itemVariants}>
        <h1>MGNREGA Performance Dashboard</h1>
        <p>Analyze and monitor the implementation of Mahatma Gandhi National Rural Employment Guarantee Act across India</p>
        <div className="hero-cta">
          <Link to="/detect-location" className="btn btn-primary">Find My District</Link>
          <Link to="/compare" className="btn btn-outline">Compare States</Link>
        </div>
      </motion.section>

      <motion.section className="state-selector" variants={itemVariants}>
        <h2>Select Your State and District</h2>
        <div className="selector-container">
          <div className="select-group">
            <label htmlFor="state">State</label>
            <select 
              id="state" 
              value={selectedState} 
              onChange={handleStateChange}
              className="select-input"
            >
              <option value="">Select a state</option>
              {states.map(state => (
                <option key={state.state_code} value={state.state_name}>
                  {state.state_name}
                </option>
              ))}
            </select>
          </div>

          {selectedState && (
            <div className="select-group">
              <label htmlFor="district">District</label>
              <select id="district" className="select-input">
                <option value="">Select a district</option>
                {districts.map(district => (
                  <option key={district.district_id} value={district.district_id}>
                    {district.district_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button 
            className="btn btn-primary view-btn"
            disabled={!selectedState || loading}
          >
            {loading ? 'Loading...' : 'View Dashboard'}
          </button>
        </div>
        {error && <p className="error-message">{error}</p>}
      </motion.section>

      <motion.section className="features" variants={itemVariants}>
        <h2>Key Features</h2>
        <div className="grid grid-3">
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Performance Metrics</h3>
            <p>Track key performance indicators like job cards issued, active workers, and person-days generated</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔍</div>
            <h3>District Analysis</h3>
            <p>Detailed analysis of MGNREGA implementation at the district level</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Historical Trends</h3>
            <p>View historical data to understand trends and progress over time</p>
          </div>
        </div>
      </motion.section>

      <motion.section className="info-section" variants={itemVariants}>
        <h2>About MGNREGA</h2>
        <p>
          The Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA) is an Indian labor law and social security measure that aims to guarantee the 'right to work'. It provides a legal guarantee for at least 100 days of employment in every financial year to adult members of any rural household willing to do public work-related unskilled manual work at the statutory minimum wage.
        </p>
        <p>
          This dashboard provides tools to monitor and analyze the implementation of MGNREGA across different states and districts in India.
        </p>
      </motion.section>
    </motion.div>
  );
};

export default Home;