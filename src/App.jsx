import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Invitation from './Invitation';
import Admin from './Admin';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/invite/:id" element={<Invitation />} />
        <Route path="/admin" element={<Admin />} />
        {/* Placeholder for root or redirect to admin */}
        <Route path="/" element={<Navigate to="/admin" />} />
      </Routes>
    </Router>
  );
}

export default App;
