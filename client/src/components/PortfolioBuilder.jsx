import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Sparkles, Github, Linkedin, Plus, ArrowLeft,
    ExternalLink, Layout, Trash2, ArrowRight, Download
} from 'lucide-react';
import axios from 'axios';

const PortfolioBuilder = () => {
    const navigate = useNavigate();
    const portfolioRef = React.useRef();

    const [portfolioData, setPortfolioData] = useState({
        name: '',
        jobTitle: '',
        bio: '',
        email: '',
        skills: [],
        projects: [],
        socials: {
            github: '',
            linkedin: ''
        }
    });

    const [skillInput, setSkillInput] = useState('');
    const [currentStep, setCurrentStep] = useState(1);

    const [loadingAI, setLoadingAI] = useState({
        bio: false,
        skills: false,
        project: null // index of project
    });

    const generateBio = async () => {
        if (!portfolioData.jobTitle) {
            alert('Please enter a Professional Title first.');
            return;
        }
        setLoadingAI(prev => ({ ...prev, bio: true }));
        try {
            const response = await axios.post('/api/v1/portfolios/generate', {
                type: 'bio',
                jobTitle: portfolioData.jobTitle,
                details: portfolioData.bio
            });
            if (response.data.success) {
                setPortfolioData(prev => ({ ...prev, bio: response.data.data }));
            }
        } catch (err) {
            console.error('AI Bio Error:', err);
            alert('Failed to generate AI Bio. Please ensure the backend server is running.');
        } finally {
            setLoadingAI(prev => ({ ...prev, bio: false }));
        }
    };

    const generateSkills = async () => {
        if (!portfolioData.jobTitle) {
            alert('Please enter a Professional Title first.');
            return;
        }
        setLoadingAI(prev => ({ ...prev, skills: true }));
        try {
            const response = await axios.post('/api/v1/portfolios/generate', {
                type: 'skills',
                jobTitle: portfolioData.jobTitle
            });
            if (response.data.success) {
                const newSkills = response.data.data;
                setPortfolioData(prev => ({
                    ...prev,
                    skills: [...new Set([...prev.skills, ...newSkills])]
                }));
            }
        } catch (err) {
            console.error('AI Skills Error:', err);
            alert('Failed to suggest AI skills. Please ensure the backend server is running.');
        } finally {
            setLoadingAI(prev => ({ ...prev, skills: false }));
        }
    };

    const generateProjectDesc = async (index) => {
        const project = portfolioData.projects[index];
        if (!project.title || !portfolioData.jobTitle) {
            alert('Project Name and Professional Title are required.');
            return;
        }
        setLoadingAI(prev => ({ ...prev, project: index }));
        try {
            const response = await axios.post('/api/v1/portfolios/generate', {
                type: 'project',
                jobTitle: portfolioData.jobTitle,
                projectName: project.title,
                details: project.tech
            });
            if (response.data.success) {
                const newProjects = [...portfolioData.projects];
                newProjects[index].description = response.data.data;
                setPortfolioData(prev => ({ ...prev, projects: newProjects }));
            }
        } catch (err) {
            console.error('AI Project Error:', err);
            alert('Failed to generate project description.');
        } finally {
            setLoadingAI(prev => ({ ...prev, project: null }));
        }
    };

    const downloadWebsite = () => {
        let cssRules = '';
        try {
            for (let i = 0; i < document.styleSheets.length; i++) {
                const sheet = document.styleSheets[i];
                try {
                    const rules = sheet.cssRules || sheet.rules;
                    if (rules) {
                        for (let j = 0; j < rules.length; j++) {
                            cssRules += rules[j].cssText + '\n';
                        }
                    }
                } catch (e) {
                    console.warn('Could not read css rules', e);
                }
            }
        } catch (err) {
            console.error('Error fetching styles:', err);
        }

        const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${portfolioData.name || 'Portfolio'}</title>
    <style>
        ${cssRules}
        body { margin: 0; padding: 0; background: #0f172a; color: white; min-height: 100vh; font-family: system-ui, -apple-system, sans-serif; }
        .portfolio-content-canvas { width: 100%; max-width: 1200px; margin: 0 auto; min-height: 100vh; padding: 2rem; box-sizing: border-box; }
    </style>
</head>
<body>
    <div class="portfolio-content-canvas">
        ${portfolioRef.current.innerHTML}
    </div>
</body>
</html>`;

        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${portfolioData.name ? portfolioData.name.replace(/\s+/g, '-').toLowerCase() : 'portfolio'}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleBasicChange = (e) => {
        const { name, value } = e.target;
        setPortfolioData(prev => ({ ...prev, [name]: value }));
    };

    const handleSocialChange = (e) => {
        const { name, value } = e.target;
        setPortfolioData(prev => ({
            ...prev,
            socials: { ...prev.socials, [name]: value }
        }));
    };

    const handleProjectChange = (index, field, value) => {
        const newProjects = [...portfolioData.projects];
        newProjects[index][field] = value;
        setPortfolioData(prev => ({ ...prev, projects: newProjects }));
    };

    const addProject = () => {
        setPortfolioData(prev => ({
            ...prev,
            projects: [...prev.projects, { title: '', description: '', link: '', tech: '' }]
        }));
    };

    const removeProject = (index) => {
        setPortfolioData(prev => ({
            ...prev,
            projects: prev.projects.filter((_, i) => i !== index)
        }));
    };

    const addSkill = () => {
        if (skillInput.trim()) {
            const newSkills = skillInput.split(',').map(s => s.trim()).filter(s => s !== '');
            setPortfolioData(prev => ({
                ...prev,
                skills: [...new Set([...prev.skills, ...newSkills])]
            }));
            setSkillInput('');
        }
    };

    const handleSkillKeyDown = (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            addSkill();
        }
    };

    const removeSkill = (index) => {
        setPortfolioData(prev => ({
            ...prev,
            skills: prev.skills.filter((_, i) => i !== index)
        }));
    };

    const formatProjectLink = (link) => {
        if (!link) return '';
        // If it starts with http, https, schema-less //, or is a mailto/tel link
        if (/^https?:\/\//i.test(link) || link.startsWith('//') || link.startsWith('mailto:') || link.startsWith('tel:')) {
            return link;
        }
        // If it looks like a local windows file path (e.g., C:\ or d:/)
        if (/^[a-zA-Z]:[\\/]/.test(link)) {
            return `file:///${link.replace(/\\/g, '/')}`;
        }
        // Otherwise, assume it's a website and missing https://
        return `https://${link}`;
    };

    return (
        <div className="builder-container portfolio-builder-wrapper">
            <div className="builder-sidebar">
                <div className="sidebar-header">
                    <button className="btn-back" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={18} />
                    </button>
                    <h2>Portfolio Editor</h2>
                    <div className="sidebar-actions">
                        <button className="btn-save" onClick={downloadWebsite}><Download size={18} /> Website</button>
                    </div>
                </div>

                {/* Step Progress Indicators */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', padding: '0 1.5rem' }}>
                    {[1, 2, 3, 4].map((step) => (
                        <div key={step} style={{
                            flex: 1,
                            height: '4px',
                            background: currentStep >= step ? '#6366f1' : '#e2e8f0',
                            borderRadius: '2px',
                            transition: 'background 0.3s ease'
                        }} />
                    ))}
                </div>

                {currentStep === 1 && (
                    <div className="form-section fade-in">
                        <div className="section-title-ai">
                            <h3>Identity</h3>
                            <button className="btn-ai-mini" onClick={generateBio} disabled={loadingAI.bio}>
                                <Sparkles size={12} /> {loadingAI.bio ? '...' : 'AI Bio'}
                            </button>
                        </div>
                        <input type="text" name="name" placeholder="Full Name" value={portfolioData.name} onChange={handleBasicChange} className="modern-input" />
                        <input type="text" name="jobTitle" placeholder="Professional Title (e.g. Lead Developer)" value={portfolioData.jobTitle} onChange={handleBasicChange} className="modern-input" />
                        <textarea name="bio" rows="4" placeholder="Tell your story..." value={portfolioData.bio} onChange={handleBasicChange} className="modern-textarea"></textarea>
                    </div>
                )}

                {currentStep === 2 && (
                    <div className="form-section fade-in">
                        <div className="section-title-ai">
                            <h3>Core Skills</h3>
                            <button className="btn-ai-mini" onClick={generateSkills} disabled={loadingAI.skills}>
                                <Sparkles size={12} /> {loadingAI.skills ? '...' : 'AI Suggest'}
                            </button>
                        </div>
                        <div className="input-ai-row">
                            <input
                                type="text"
                                placeholder="Type skill (e.g. React) and add"
                                value={skillInput}
                                onChange={(e) => setSkillInput(e.target.value)}
                                onKeyDown={handleSkillKeyDown}
                                className="modern-input"
                            />
                            <button className="btn-ai-mini" onClick={addSkill} title="Add Skill">
                                <Plus size={14} />
                            </button>
                        </div>
                        <div className="skills-tags">
                            {portfolioData.skills.map((skill, index) => (
                                <span key={index} className="skill-tag">
                                    {skill}
                                    <Trash2 size={12} onClick={() => removeSkill(index)} />
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {currentStep === 3 && (
                    <div className="form-section fade-in">
                        <div className="section-header">
                            <h3>Projects</h3>
                            <button className="btn-add" onClick={addProject}><Plus size={16} /></button>
                        </div>
                        {portfolioData.projects.map((proj, i) => (
                            <div key={i} className="item-group card-styled">
                                <input type="text" placeholder="Project Name" value={proj.title} onChange={(e) => handleProjectChange(i, 'title', e.target.value)} className="modern-input" />
                                <div className="input-ai-row">
                                    <input type="text" placeholder="Tech Stack" value={proj.tech} onChange={(e) => handleProjectChange(i, 'tech', e.target.value)} className="modern-input" />
                                    <button className="btn-ai-mini" onClick={() => generateProjectDesc(i)} disabled={loadingAI.project === i}>
                                        <Sparkles size={12} />
                                    </button>
                                </div>
                                <input type="text" placeholder="Project Link (URL)" value={proj.link} onChange={(e) => handleProjectChange(i, 'link', e.target.value)} className="modern-input" />
                                <textarea placeholder="Description" value={proj.description} onChange={(e) => handleProjectChange(i, 'description', e.target.value)} className="modern-textarea"></textarea>
                                <button className="btn-delete-mini" onClick={() => removeProject(i)}><Trash2 size={14} /></button>
                            </div>
                        ))}
                    </div>
                )}

                {currentStep === 4 && (
                    <div className="form-section fade-in">
                        <h3>Social Presence & Contact</h3>
                        <input type="email" name="email" placeholder="Contact Email" value={portfolioData.email} onChange={handleBasicChange} className="modern-input" />
                        <div className="input-group-modern">
                            <Github size={16} />
                            <input type="text" name="github" placeholder="GitHub Username" value={portfolioData.socials.github} onChange={handleSocialChange} />
                        </div>
                        <div className="input-group-modern">
                            <Linkedin size={16} />
                            <input type="text" name="linkedin" placeholder="LinkedIn Profile" value={portfolioData.socials.linkedin} onChange={handleSocialChange} />
                        </div>
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 1.5rem', marginTop: 'auto' }}>
                    <button 
                        onClick={() => setCurrentStep(prev => prev - 1)} 
                        disabled={currentStep === 1}
                        style={{ 
                            padding: '0.6rem 1.2rem', 
                            borderRadius: '8px', 
                            border: '1px solid #e2e8f0', 
                            background: 'white', 
                            color: '#64748b', 
                            fontWeight: '600', 
                            cursor: currentStep === 1 ? 'not-allowed' : 'pointer',
                            opacity: currentStep === 1 ? 0.5 : 1
                        }}>
                        Back
                    </button>
                    <button 
                        onClick={() => setCurrentStep(prev => prev + 1)} 
                        disabled={currentStep === 4}
                        style={{ 
                            padding: '0.6rem 1.2rem', 
                            borderRadius: '8px', 
                            border: 'none', 
                            background: '#6366f1', 
                            color: 'white', 
                            fontWeight: '600', 
                            cursor: currentStep === 4 ? 'not-allowed' : 'pointer',
                            opacity: currentStep === 4 ? 0.5 : 1
                        }}>
                        {currentStep === 4 ? 'Done' : 'Next'}
                    </button>
                </div>
            </div>

            <div className="builder-preview portfolio-preview-bg">
                <div className="portfolio-content-canvas" ref={portfolioRef}>
                    <nav className="portfolio-nav">
                        <div className="portfolio-logo">
                            <div className="logo-initial">{portfolioData.name ? portfolioData.name.charAt(0) : 'P'}</div>
                            <span className="logo-text">{portfolioData.name || 'Your Name'}</span>
                        </div>
                        <div className="portfolio-nav-links">
                        </div>
                    </nav>

                    {currentStep >= 1 && (
                        <section className="portfolio-hero">
                            <h1 className="hero-title">
                                Digital Experience <br />
                                Crafted by <span className="gradient-text">{portfolioData.name || 'Creative Mind'}</span>
                            </h1>
                            <p className="hero-subtitle">{portfolioData.bio || 'Building the future of digital products with cutting-edge technologies.'}</p>
                            <div className="hero-cta">
                                {portfolioData.projects.length > 0 && (
                                    <button 
                                        className="btn-primary-glow"
                                        onClick={() => document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })}
                                    >
                                        Explore Work <ArrowRight size={18} />
                                    </button>
                                )}
                                {currentStep >= 4 && (
                                    <div className="hero-socials-row">
                                        {portfolioData.socials.github && <Github size={20} className="social-icon-hover" />}
                                        {portfolioData.socials.linkedin && <Linkedin size={20} className="social-icon-hover" />}
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {currentStep >= 2 && (
                        <section id="skills" className="portfolio-skills-section">
                            <h2 className="section-heading">Technical Arsenal</h2>
                            <div className="skills-grid-modern">
                                {portfolioData.skills.length > 0 ? (
                                    portfolioData.skills.map((s, i) => (
                                        <div key={i} className="modern-skill-blob">{s}</div>
                                    ))
                                ) : (
                                    <p className="placeholder-text">Add your expertise in the sidebar...</p>
                                )}
                            </div>
                        </section>
                    )}

                    {currentStep >= 3 && (
                        <section id="work" className="portfolio-work-section">
                            <div className="work-header">
                                <h2 className="section-heading">Featured Projects</h2>
                                <p>Handpicked selection of my best work</p>
                            </div>
                            <div className="projects-masonry">
                                {portfolioData.projects.length > 0 ? (
                                    portfolioData.projects.map((proj, i) => (
                                        <div key={i} className="project-card-premium">
                                            <div className="card-mock-visual">
                                                <Layout size={40} className="visual-icon" />
                                                <div className="card-overlay"></div>
                                            </div>
                                            <div className="card-body-premium">
                                                <span className="card-category">{proj.tech || 'Development'}</span>
                                                <h3>{proj.title || 'Untitled Project'}</h3>
                                                <p>{proj.description || 'Project details will appear here after AI generation or manual entry.'}</p>
                                                <div className="card-actions-premium">
                                                    {proj.link ? (
                                                        <a 
                                                            href={formatProjectLink(proj.link)} 
                                                            target="_blank" 
                                                            rel="noopener noreferrer" 
                                                            className="btn-case-study"
                                                            style={{ textDecoration: 'none' }}
                                                        >
                                                            View Project
                                                        </a>
                                                    ) : (
                                                        <span />
                                                    )}
                                                    {proj.link && (
                                                        <a 
                                                            href={formatProjectLink(proj.link)}
                                                            target="_blank" 
                                                            rel="noopener noreferrer" 
                                                            style={{ color: 'inherit' }}
                                                        >
                                                            <ExternalLink size={18} className="project-link-icon" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-work-state">
                                        <Layout size={60} strokeWidth={1} style={{ opacity: 0.1 }} />
                                        <p>Your journey starts with your first project.</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {currentStep >= 4 && (
                        <>
                            <section className="portfolio-cta-footer">
                                <div className="cta-container">
                                    <h2 className="cta-title">Ready to start a <span className="gradient-text">new project?</span></h2>
                                    <p>Let's turn your vision into reality.</p>
                                    <a href={`mailto:${portfolioData.email}`} className="btn-contact-large">
                                        {portfolioData.email || 'hello@portfolio.com'}
                                    </a>
                                    <div className="hero-socials-row" style={{ marginTop: '1.5rem', justifyContent: 'center' }}>
                                        {portfolioData.socials.github && (
                                            <a href={portfolioData.socials.github} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                                                <Github size={24} className="social-icon-hover" />
                                            </a>
                                        )}
                                        {portfolioData.socials.linkedin && (
                                            <a href={portfolioData.socials.linkedin} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}>
                                                <Linkedin size={24} className="social-icon-hover" />
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </section>

                            <footer className="simple-footer">
                                <p>&copy; {new Date().getFullYear()} {portfolioData.name || 'Portfolio'}. Crafted with AI Career Studio.</p>
                            </footer>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PortfolioBuilder;
