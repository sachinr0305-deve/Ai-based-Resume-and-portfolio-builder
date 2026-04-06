import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import ResumeBuilder from './components/ResumeBuilder';
import PortfolioBuilder from './components/PortfolioBuilder';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import Register from './components/Register';

const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/login" />;
};

const LandingPage = () => {
    return (
        <div className="landing-container">
            <nav className="navbar">
                <div className="logo">
                    <Sparkles className="icon-gold" />
                    <span>Resume & Portfolio</span>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none', padding: '0.5rem 1rem' }}>Login</Link>
                    <Link to="/register" className="btn-primary" style={{ textDecoration: 'none', padding: '0.5rem 1rem' }}>Register</Link>
                </div>
            </nav>

            <header className="hero">
                <div className="hero-content">
                    <h1>Build Your Future with <span className="text-gradient">AI Precision</span></h1>
                    <p>Create professional resumes and stunning portfolios in minutes with our advanced AI engine.</p>
                    <div className="hero-actions">
                        <Link to="/dashboard" className="btn-primary-lg" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            Get Started <ArrowRight size={20} />
                        </Link>
                    </div>
                </div>
            </header>
        </div>
    );
};

function App() {
    return (
        <Router>
            <div className="app-wrapper">
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                    <Route path="/builder" element={<PrivateRoute><ResumeBuilder /></PrivateRoute>} />
                    <Route path="/portfolio-builder" element={<PrivateRoute><PortfolioBuilder /></PrivateRoute>} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
