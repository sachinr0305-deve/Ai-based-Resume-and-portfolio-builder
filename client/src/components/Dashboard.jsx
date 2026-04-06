import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, FileText, Layout, ArrowRight, ArrowLeft } from 'lucide-react';

const Dashboard = () => {
    const navigate = useNavigate();

    return (
        <div className="landing-container">
            <nav className="navbar">
                <div className="logo">
                    <Sparkles className="icon-gold" />
                    <span>Career Studio</span>
                </div>
                <div className="nav-links" style={{ display: 'flex', gap: '1rem' }}>
                    <button
                        onClick={() => navigate('/')}
                        className="btn-secondary"
                        style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '0.5rem 1rem' }}
                    >
                        <ArrowLeft size={18} /> Back to Home
                    </button>
                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            navigate('/login');
                        }}
                        className="btn-primary"
                        style={{ display: 'flex', alignItems: 'center', padding: '0.5rem 1rem', background: '#e11d48', color: 'white' }}
                    >
                        Logout
                    </button>
                </div>
            </nav>

            <header className="hero" style={{ minHeight: '60vh' }}>
                <div className="hero-content">
                    <h1>Welcome to your <span className="text-gradient">Career Studio</span></h1>
                    <p>Choose your tool and start building your professional presence.</p>
                </div>
            </header>

            <section className="features" style={{ marginTop: '-100px', position: 'relative', zIndex: 10 }}>
                <div className="feature-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/builder')}>
                    <div className="feature-icon"><FileText size={32} /></div>
                    <h3>Resume Builder</h3>
                    <p>Craft a perfect resume with AI-curated content and professional layouts.</p>
                    <button className="btn-primary" style={{ marginTop: '1.5rem', width: '100%' }}>Launch Builder</button>
                </div>

                <div className="feature-card" style={{ cursor: 'pointer' }} onClick={() => navigate('/portfolio-builder')}>
                    <div className="feature-icon"><Layout size={32} /></div>
                    <h3>Portfolio Maker</h3>
                    <p>Create a stunning online presence to showcase your best works and skills.</p>
                    <button className="btn-primary" style={{ marginTop: '1.5rem', width: '100%' }}>Create Portfolio</button>
                </div>
            </section>

            <footer style={{ textAlign: 'center', padding: '4rem', color: 'var(--gray)', fontSize: '0.9rem' }}>
                <p>&copy; 2026 AI Career Studio.</p>
            </footer>
        </div>
    );
};

export default Dashboard;
