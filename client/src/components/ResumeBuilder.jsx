import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Plus, Trash2, ArrowLeft, Sparkles } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import axios from 'axios';
import { saveAs } from 'file-saver';
import { 
    Document, 
    Packer, 
    Paragraph, 
    TextRun, 
    HeadingLevel, 
    AlignmentType,
    BorderStyle,
    ExternalHyperlink
} from 'docx';

const ResumeBuilder = () => {
    const navigate = useNavigate();
    const resumeRef = useRef();

    const [resumeData, setResumeData] = useState({
        personalDetails: {
            fullName: '',
            jobTitle: '',
            email: '',
            phone: '',
            address: '',
            githubLink: '',
            linkedinLink: '',
            summary: ''
        },
        experience: [],
        education: [],
        projects: [],
        certifications: [],
        skills: []
    });



    const [loadingAI, setLoadingAI] = useState({

        summary: false,
        roles: false
    });
    const [roleSuggestions, setRoleSuggestions] = useState([]);
    const [showRoleSuggestions, setShowRoleSuggestions] = useState(false);

    const handlePersonalChange = (e) => {
        const { name, value } = e.target;
        setResumeData(prev => ({
            ...prev,
            personalDetails: { ...prev.personalDetails, [name]: value }
        }));
    };

    const callAI = async (payload) => {
        try {
            const response = await axios.post('/api/v1/resumes/generate', payload);
            return response.data;
        } catch (err) {
            console.error('AI Error:', err);
            return null;
        }
    };

    const generateSummary = async () => {
        if (!resumeData.personalDetails.jobTitle) {
            alert('Job Title required for AI Summary!');
            return;
        }
        setLoadingAI(prev => ({ ...prev, summary: true }));
        try {
            const data = await callAI({
                action: 'summary',
                jobTitle: resumeData.personalDetails.jobTitle,
                details: resumeData.personalDetails.summary
            });

            if (data && data.success) {
                setResumeData(prev => ({
                    ...prev,
                    personalDetails: { ...prev.personalDetails, summary: data.data.summary }
                }));
            } else {
                alert('AI Service Error. Please check your API key.');
            }
        } catch (err) {
            console.error('Summary Generation Error:', err);
            alert('Failed to connect to AI service. Ensure the backend server is running.');
        } finally {
            setLoadingAI(prev => ({ ...prev, summary: false }));
        }
    };

    const suggestRoles = async () => {
        setLoadingAI(prev => ({ ...prev, roles: true }));
        setRoleSuggestions([]);
        setShowRoleSuggestions(true);
        try {
            const data = await callAI({
                action: 'suggest_roles',
                jobTitle: resumeData.personalDetails.jobTitle
            });

            if (data && data.success && data.data && data.data.roles) {
                setRoleSuggestions(data.data.roles);
            } else {
                setRoleSuggestions([
                    'Software Engineer', 'Web Developer', 'Data Scientist', 'Data Analyst', 'Frontend Developer',
                    'Backend Developer', 'Full Stack Developer', 'Machine Learning Engineer', 'DevOps Engineer',
                    'System Administrator', 'Network Engineer', 'Cybersecurity Analyst', 'Cloud Architect',
                    'UI/UX Designer', 'Product Manager', 'QA Engineer', 'Mobile App Developer',
                    'Marketing Manager', 'Sales Executive', 'Human Resources Manager', 'Financial Analyst',
                    'Accountant', 'Business Analyst', 'Operations Manager', 'Project Manager',
                    'Customer Service Representative', 'Teacher', 'Registered Nurse',
                    'Graphic Designer', 'Content Writer', 'Mechanical Engineer', 'Civil Engineer',
                    'Architect', 'Chef', 'Event Planner', 'Real Estate Agent', 'Legal Counsel'
                ]);
            }
        } catch (err) {
            console.error('Roles Generation Error:', err);
            setRoleSuggestions([
                'Software Engineer', 'Web Developer', 'Data Scientist', 'Data Analyst', 'Frontend Developer',
                'Backend Developer', 'Full Stack Developer', 'Machine Learning Engineer', 'DevOps Engineer',
                'System Administrator', 'Network Engineer', 'Cybersecurity Analyst', 'Cloud Architect',
                'UI/UX Designer', 'Product Manager', 'QA Engineer', 'Mobile App Developer',
                'Marketing Manager', 'Sales Executive', 'Human Resources Manager', 'Financial Analyst',
                'Accountant', 'Business Analyst', 'Operations Manager', 'Project Manager',
                'Customer Service Representative', 'Teacher', 'Registered Nurse',
                'Graphic Designer', 'Content Writer', 'Mechanical Engineer', 'Civil Engineer',
                'Architect', 'Chef', 'Event Planner', 'Real Estate Agent', 'Legal Counsel'
            ]);
        } finally {
            setLoadingAI(prev => ({ ...prev, roles: false }));
        }
    };

    const addItem = (section) => {
        const templates = {
            experience: { company: '', position: '', startDate: '', endDate: '', description: '' },
            education: { school: '', degree: '', year: '' },
            projects: { title: '', description: '', link: '' },
            certifications: { name: '', issuedBy: '', year: '' },
            skills: { name: '', level: '', description: '' }
        };
        setResumeData(prev => ({
            ...prev,
            [section]: [...prev[section], templates[section]]
        }));
    };

    const removeItem = (section, index) => {
        setResumeData(prev => ({
            ...prev,
            [section]: prev[section].filter((_, i) => i !== index)
        }));
    };

    const handleItemChange = (section, index, e) => {
        const { name, value } = e.target;
        const newList = [...resumeData[section]];
        newList[index][name] = value;
        setResumeData(prev => ({ ...prev, [section]: newList }));
    };


    const downloadPDF = () => {
        const doc = new jsPDF('p', 'mm', 'a4');
        let y = 20;
        const margin = 20;
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        const contentWidth = pageWidth - (2 * margin);

        const checkNewPage = (h) => {
            if (y + h > pageHeight - 15) {
                doc.addPage();
                y = margin;
            }
        };

        const addDivider = () => {
            doc.setDrawColor(0);
            doc.setLineWidth(0.5);
            doc.line(margin, y, pageWidth - margin, y);
            y += 6;
        };

        // Name and Job Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(22);
        const name = (resumeData.personalDetails.fullName || 'YOUR NAME').toUpperCase();
        doc.text(name, pageWidth / 2, y, { align: 'center' });
        y += 8;

        doc.setFontSize(14);
        doc.text((resumeData.personalDetails.jobTitle || 'Job Title').toUpperCase(), pageWidth / 2, y, { align: 'center' });
        y += 10;

        // Contact Info
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const contactArr = [
            resumeData.personalDetails.email,
            resumeData.personalDetails.phone,
            resumeData.personalDetails.address
        ].filter(Boolean);
        doc.text(contactArr.join('  |  '), pageWidth / 2, y, { align: 'center' });
        y += 6;

        const linksArr = [];
        if (resumeData.personalDetails.githubLink) linksArr.push(`GitHub: ${resumeData.personalDetails.githubLink.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "")}`);
        if (resumeData.personalDetails.linkedinLink) linksArr.push(`LinkedIn: ${resumeData.personalDetails.linkedinLink.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "")}`);
        if (linksArr.length > 0) {
            doc.text(linksArr.join('   '), pageWidth / 2, y, { align: 'center' });
            y += 10;
        } else {
            y += 4;
        }

        // Summary
        if (resumeData.personalDetails.summary) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('PROFILE SUMMARY', margin, y);
            y += 2;
            addDivider();
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(10);
            const lines = doc.splitTextToSize(resumeData.personalDetails.summary, contentWidth);
            doc.text(lines, margin, y);
            y += (lines.length * 5) + 8;
        }

        // Experience
        if (resumeData.experience.length > 0) {
            checkNewPage(20);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('EXPERIENCE', margin, y);
            y += 2;
            addDivider();

            resumeData.experience.forEach(exp => {
                checkNewPage(25);
                doc.setFontSize(10.5);
                doc.setFont('helvetica', 'bold');
                doc.text(exp.position, margin, y);
                doc.text(`${exp.startDate} - ${exp.endDate}`, pageWidth - margin, y, { align: 'right' });
                y += 5;
                doc.setFont('helvetica', 'oblique');
                doc.text(exp.company, margin, y);
                y += 5;
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                const descLines = doc.splitTextToSize(exp.description, contentWidth);
                doc.text(descLines, margin, y);
                y += (descLines.length * 5) + 8;
            });
        }

        // Projects
        if (resumeData.projects.length > 0) {
            checkNewPage(20);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('PROJECTS', margin, y);
            y += 2;
            addDivider();

            resumeData.projects.forEach(proj => {
                checkNewPage(20);
                doc.setFontSize(10.5);
                doc.setFont('helvetica', 'bold');
                doc.text(proj.title, margin, y);
                if (proj.link) {
                    doc.setFontSize(9);
                    doc.setFont('helvetica', 'normal');
                    doc.setTextColor(100);
                    doc.text(proj.link, pageWidth - margin, y, { align: 'right' });
                }
                y += 5;
                doc.setTextColor(0);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(10);
                const pLines = doc.splitTextToSize(proj.description, contentWidth);
                doc.text(pLines, margin, y);
                y += (pLines.length * 5) + 8;
            });
        }

        // Skills
        if (resumeData.skills.length > 0) {
            checkNewPage(20);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('TECHNICAL SKILLS', margin, y);
            y += 2;
            addDivider();

            resumeData.skills.forEach(skill => {
                checkNewPage(10);
                doc.setFontSize(10);
                doc.setFont('helvetica', 'bold');
                const skillName = `${skill.name}${skill.level ? ` (${skill.level}): ` : ': '}`;
                doc.text(skillName, margin, y);
                const xOffset = doc.getTextWidth(skillName);
                doc.setFont('helvetica', 'normal');
                const sDesc = doc.splitTextToSize(skill.description || '', contentWidth - xOffset);
                doc.text(sDesc, margin + xOffset, y);
                y += (sDesc.length * 5) + 2;
            });
            y += 8;
        }

        // Education
        if (resumeData.education.length > 0) {
            checkNewPage(20);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('EDUCATION', margin, y);
            y += 2;
            addDivider();

            resumeData.education.forEach(edu => {
                checkNewPage(15);
                doc.setFontSize(10.5);
                doc.setFont('helvetica', 'bold');
                doc.text(edu.degree, margin, y);
                doc.text(edu.year, pageWidth - margin, y, { align: 'right' });
                y += 5;
                doc.setFont('helvetica', 'normal');
                doc.text(edu.school, margin, y);
                y += 10;
            });
        }

        // Certifications
        if (resumeData.certifications.length > 0) {
            checkNewPage(20);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text('CERTIFICATIONS', margin, y);
            y += 2;
            addDivider();

            resumeData.certifications.forEach(cert => {
                checkNewPage(15);
                doc.setFontSize(10.5);
                doc.setFont('helvetica', 'bold');
                doc.text(cert.name, margin, y);
                doc.text(cert.year, pageWidth - margin, y, { align: 'right' });
                y += 5;
                doc.setFont('helvetica', 'normal');
                doc.text(cert.issuedBy, margin, y);
                y += 10;
            });
        }

        doc.save(`${resumeData.personalDetails.fullName || 'resume'}.pdf`);
    };


    const downloadDOCX = () => {
        const createHeader = (title) => {
            return new Paragraph({
                text: title.toUpperCase(),
                heading: HeadingLevel.HEADING_2,
                border: {
                    bottom: {
                        color: "000000",
                        space: 1,
                        style: BorderStyle.SINGLE,
                        size: 6,
                    },
                },
                spacing: {
                    before: 240, 
                    after: 120,   
                },
            });
        };

        const children = [];

        // Header info
        children.push(
            new Paragraph({
                children: [
                    new TextRun({
                        text: (resumeData.personalDetails.fullName || 'YOUR NAME').toUpperCase(),
                        bold: true,
                        size: 44, 
                    }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 0, after: 60 },
            }),
            new Paragraph({
                children: [
                    new TextRun({
                        text: resumeData.personalDetails.jobTitle || 'Job Title',
                        bold: true,
                        size: 28, 
                        color: "333333",
                    }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 120 },
            })
        );

        // Contact details - cleaner join
        const contactDetails = [
            resumeData.personalDetails.email,
            resumeData.personalDetails.phone,
            resumeData.personalDetails.address
        ].filter(Boolean).join('  |  ');

        if (contactDetails) {
            children.push(
                new Paragraph({
                    children: [
                        new TextRun({
                            text: contactDetails,
                            size: 20,
                        }),
                    ],
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 40 },
                })
            );
        }

        // Links
        const linkChildren = [];
        if (resumeData.personalDetails.githubLink) {
            linkChildren.push(new TextRun({ text: "GitHub: ", bold: true, size: 20 }));
            linkChildren.push(new TextRun({ text: resumeData.personalDetails.githubLink.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "") + "   ", size: 20 }));
        }
        if (resumeData.personalDetails.linkedinLink) {
            linkChildren.push(new TextRun({ text: "LinkedIn: ", bold: true, size: 20 }));
            linkChildren.push(new TextRun({ text: resumeData.personalDetails.linkedinLink.replace(/^(?:https?:\/\/)?(?:www\.)?/i, ""), size: 20 }));
        }
        
        if (linkChildren.length > 0) {
            children.push(new Paragraph({ children: linkChildren, alignment: AlignmentType.CENTER, spacing: { after: 120 } }));
        }

        // Sections
        if (resumeData.personalDetails.summary) {
            children.push(createHeader("Profile Summary"));
            children.push(new Paragraph({
                children: [new TextRun({ text: resumeData.personalDetails.summary, size: 22 })],
                spacing: { after: 180 },
            }));
        }

        if (resumeData.experience.length > 0) {
            children.push(createHeader("Experience"));
            resumeData.experience.forEach((exp, idx) => {
                const isLast = idx === resumeData.experience.length - 1;
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: exp.position, bold: true, size: 24 }),
                        new TextRun({ text: `\t${exp.startDate} - ${exp.endDate}`, bold: true, size: 20 }),
                    ],
                    tabStops: [{ type: "right", position: 9000 }],
                    spacing: { before: 120 },
                }));
                children.push(new Paragraph({
                    children: [new TextRun({ text: exp.company, italics: true, size: 22 })],
                }));
                children.push(new Paragraph({
                    children: [new TextRun({ text: exp.description, size: 22 })],
                    spacing: { after: isLast ? 120 : 200 },
                }));
            });
        }

        if (resumeData.projects.length > 0) {
            children.push(createHeader("Projects"));
            resumeData.projects.forEach((proj, idx) => {
                const isLast = idx === resumeData.projects.length - 1;
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: proj.title, bold: true, size: 24 }),
                        new TextRun({ text: proj.link ? `\t${proj.link}` : "", size: 20, color: "666666" }),
                    ],
                    tabStops: [{ type: "right", position: 9000 }],
                    spacing: { before: 120 },
                }));
                children.push(new Paragraph({
                    children: [new TextRun({ text: proj.description, size: 22 })],
                    spacing: { after: isLast ? 120 : 200 },
                }));
            });
        }

        if (resumeData.skills.length > 0) {
            children.push(createHeader("Technical Skills"));
            resumeData.skills.forEach((skill, idx) => {
                const isLast = idx === resumeData.skills.length - 1;
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: skill.name, bold: true, size: 22 }),
                        new TextRun({ text: skill.level ? ` (${skill.level}): ` : ": ", size: 22 }),
                        new TextRun({ text: skill.description || "", size: 22 }),
                    ],
                    spacing: { after: isLast ? 100 : 80 },
                }));
            });
        }

        if (resumeData.education.length > 0) {
            children.push(createHeader("Education"));
            resumeData.education.forEach((edu, idx) => {
                const isLast = idx === resumeData.education.length - 1;
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: edu.degree, bold: true, size: 24 }),
                        new TextRun({ text: `\t${edu.year}`, bold: true, size: 22 }),
                    ],
                    tabStops: [{ type: "right", position: 9000 }],
                    spacing: { before: 120 },
                }));
                children.push(new Paragraph({
                    children: [new TextRun({ text: edu.school, size: 22 })],
                    spacing: { after: isLast ? 120 : 180 },
                }));
            });
        }

        if (resumeData.certifications.length > 0) {
            children.push(createHeader("Certifications"));
            resumeData.certifications.forEach((cert, idx) => {
                const isLast = idx === resumeData.certifications.length - 1;
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: cert.name, bold: true, size: 24 }),
                        new TextRun({ text: `\t${cert.year}`, bold: true, size: 22 }),
                    ],
                    tabStops: [{ type: "right", position: 9000 }],
                    spacing: { before: 120 },
                }));
                children.push(new Paragraph({
                    children: [new TextRun({ text: cert.issuedBy, size: 22 })],
                    spacing: { after: isLast ? 120 : 180 },
                }));
            });
        }

        const doc = new Document({
            sections: [{
                properties: {
                    page: {
                        margin: {
                            top: 400,    // Narrower margins to maximize space
                            right: 400,  
                            bottom: 400, 
                            left: 400,   
                        },
                    },
                },
                children: children,
            }],
        });

        Packer.toBlob(doc).then((blob) => {
            saveAs(blob, `${resumeData.personalDetails.fullName || 'resume'}.docx`);
        });
    };

    return (
        <div className="builder-container no-print">
            <div className="builder-sidebar">
                <div className="sidebar-header">
                    <button className="btn-back" onClick={() => navigate('/dashboard')}>
                        <ArrowLeft size={18} />
                    </button>
                    <h2>Resume Builder</h2>
                    <div className="sidebar-actions">

                        <button className="btn-save" onClick={downloadPDF}><Download size={18} /> Download</button>
                        <button className="btn-save" onClick={downloadDOCX} style={{ backgroundColor: '#2b5797' }}><Download size={18} /> Word</button>
                    </div>


                </div>

                {/* Personal Details */}
                <div className="form-section">
                    <h3>Personal Details</h3>
                    <input type="text" name="fullName" placeholder="Full Name" value={resumeData.personalDetails.fullName} onChange={handlePersonalChange} />
                    
                    <div style={{ position: 'relative' }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '0.8rem' }}>
                            <input type="text" name="jobTitle" placeholder="Job Title" value={resumeData.personalDetails.jobTitle} onChange={handlePersonalChange} style={{ marginBottom: 0, flex: 1 }} />
                            <button className="btn-ai" onClick={suggestRoles} disabled={loadingAI.roles} style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.75rem', whiteSpace: 'nowrap' }}>
                                <Sparkles size={14} /> {loadingAI.roles ? '...' : 'AI Roles'}
                            </button>
                        </div>
                        {showRoleSuggestions && (
                            <div className="suggestions-dropdown" style={{
                                position: 'absolute',
                                top: 'calc(100% - 0.5rem)',
                                left: 0,
                                zIndex: 10,
                                background: 'white',
                                border: '1px solid #ddd',
                                borderRadius: '4px',
                                width: '100%',
                                maxHeight: '150px',
                                overflowY: 'auto',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                            }}>
                                {loadingAI.roles ? (
                                    <div style={{ padding: '8px', color: '#666', fontSize: '0.9rem' }}>Loading AI suggestions...</div>
                                ) : (
                                    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                                        {roleSuggestions.map((role, idx) => (
                                            <li key={idx} 
                                                style={{ padding: '8px 12px', cursor: 'pointer', borderBottom: '1px solid #eee', fontSize: '0.9rem', color: '#333' }}
                                                onClick={() => {
                                                    handlePersonalChange({ target: { name: 'jobTitle', value: role } });
                                                    setShowRoleSuggestions(false);
                                                }}
                                                onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f0f0f0'}
                                                onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                            >
                                                {role}
                                            </li>
                                        ))}
                                        {roleSuggestions.length > 0 && (
                                            <li style={{ padding: '4px', textAlign: 'center' }}>
                                                <button onClick={() => setShowRoleSuggestions(false)} style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '0.8rem' }}>Close</button>
                                            </li>
                                        )}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                    <input type="email" name="email" placeholder="Email" value={resumeData.personalDetails.email} onChange={handlePersonalChange} />
                    <input type="text" name="phone" placeholder="Phone" value={resumeData.personalDetails.phone} onChange={handlePersonalChange} />
                    <input type="text" name="address" placeholder="Address" value={resumeData.personalDetails.address} onChange={handlePersonalChange} />
                    <input type="text" name="githubLink" placeholder="GitHub URL" value={resumeData.personalDetails.githubLink} onChange={handlePersonalChange} />
                    <input type="text" name="linkedinLink" placeholder="LinkedIn URL" value={resumeData.personalDetails.linkedinLink} onChange={handlePersonalChange} />

                    <div className="section-header" style={{ marginTop: '1rem' }}>
                        <h3>Professional Summary</h3>
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="btn-ai" onClick={generateSummary} disabled={loadingAI.summary} style={{ width: 'auto', padding: '0.4rem 0.8rem', fontSize: '0.75rem' }}>
                                <Sparkles size={14} /> {loadingAI.summary ? 'Thinking...' : 'AI Summary'}
                            </button>
                        </div>
                    </div>
                    <textarea name="summary" rows="6" placeholder="Write your professional summary here..." value={resumeData.personalDetails.summary} onChange={handlePersonalChange}></textarea>
                </div>

                {/* Experience */}
                <div className="form-section">
                    <div className="section-header">
                        <h3>Experience</h3>
                        <button className="btn-add" onClick={() => addItem('experience')}><Plus size={16} /></button>
                    </div>
                    {resumeData.experience.map((exp, index) => (
                        <div key={index} className="item-group">
                            <input type="text" name="company" placeholder="Company" value={exp.company} onChange={(e) => handleItemChange('experience', index, e)} />
                            <input type="text" name="position" placeholder="Position" value={exp.position} onChange={(e) => handleItemChange('experience', index, e)} />
                            <div className="row">
                                <input type="text" name="startDate" placeholder="Start Date" value={exp.startDate} onChange={(e) => handleItemChange('experience', index, e)} />
                                <input type="text" name="endDate" placeholder="End Date" value={exp.endDate} onChange={(e) => handleItemChange('experience', index, e)} />
                            </div>

                            <textarea name="description" rows="5" placeholder="Description" value={exp.description} onChange={(e) => handleItemChange('experience', index, e)}></textarea>
                            <button className="btn-delete" onClick={() => removeItem('experience', index)}><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>

                {/* Projects */}
                <div className="form-section">
                    <div className="section-header">
                        <h3>Projects</h3>
                        <button className="btn-add" onClick={() => addItem('projects')}><Plus size={16} /></button>
                    </div>
                    {resumeData.projects.map((proj, index) => (
                        <div key={index} className="item-group">
                            <input type="text" name="title" placeholder="Project Title" value={proj.title} onChange={(e) => handleItemChange('projects', index, e)} />
                            <input type="text" name="link" placeholder="Project Link" value={proj.link} onChange={(e) => handleItemChange('projects', index, e)} />
                            <textarea name="description" rows="5" placeholder="Description" value={proj.description} onChange={(e) => handleItemChange('projects', index, e)}></textarea>
                            <button className="btn-delete" onClick={() => removeItem('projects', index)}><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>

                {/* Technical Skills */}
                <div className="form-section">
                    <div className="section-header">
                        <h3>Technical Skills</h3>
                        <button className="btn-add" onClick={() => addItem('skills')}><Plus size={16} /></button>
                    </div>
                    {resumeData.skills.map((skill, index) => (
                        <div key={index} className="item-group">
                            <input type="text" name="name" placeholder="Skill Name (e.g. JavaScript)" value={skill.name} onChange={(e) => handleItemChange('skills', index, e)} />
                            <input type="text" name="level" placeholder="Level (e.g. Advanced)" value={skill.level} onChange={(e) => handleItemChange('skills', index, e)} />
                            <textarea name="description" rows="4" placeholder="Short details/Projects used in" value={skill.description} onChange={(e) => handleItemChange('skills', index, e)}></textarea>
                            <button className="btn-delete" onClick={() => removeItem('skills', index)}><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>

                {/* Education */}
                <div className="form-section">
                    <div className="section-header">
                        <h3>Education</h3>
                        <button className="btn-add" onClick={() => addItem('education')}><Plus size={16} /></button>
                    </div>
                    {resumeData.education.map((edu, index) => (
                        <div key={index} className="item-group">
                            <input type="text" name="school" placeholder="School/University" value={edu.school} onChange={(e) => handleItemChange('education', index, e)} />
                            <input type="text" name="degree" placeholder="Degree" value={edu.degree} onChange={(e) => handleItemChange('education', index, e)} />
                            <input type="text" name="year" placeholder="Year" value={edu.year} onChange={(e) => handleItemChange('education', index, e)} />
                            <button className="btn-delete" onClick={() => removeItem('education', index)}><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>

                {/* Certifications */}
                <div className="form-section">
                    <div className="section-header">
                        <h3>Certifications</h3>
                        <button className="btn-add" onClick={() => addItem('certifications')}><Plus size={16} /></button>
                    </div>
                    {resumeData.certifications.map((cert, index) => (
                        <div key={index} className="item-group">
                            <input type="text" name="name" placeholder="Certification Name" value={cert.name} onChange={(e) => handleItemChange('certifications', index, e)} />
                            <input type="text" name="issuedBy" placeholder="Issued By" value={cert.issuedBy} onChange={(e) => handleItemChange('certifications', index, e)} />
                            <input type="text" name="year" placeholder="Year" value={cert.year} onChange={(e) => handleItemChange('certifications', index, e)} />
                            <button className="btn-delete" onClick={() => removeItem('certifications', index)}><Trash2 size={16} /></button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="builder-preview">
                <div className="resume-paper" ref={resumeRef} style={{
                    boxShadow: '0 0 20px rgba(0,0,0,0.1)',
                    background: 'white',
                    backgroundImage: 'linear-gradient(to bottom, transparent 296mm, #eee 296mm, #eee 297mm, transparent 297mm)',
                    backgroundSize: '100% 297mm',
                    minHeight: '297mm',
                    height: 'auto',
                    padding: '20mm'
                }}>

                    <header className="resume-header" style={{ marginBottom: '1.5rem' }}>
                        <h1>{resumeData.personalDetails.fullName || 'YOUR NAME'}</h1>
                        <p className="job-title">{resumeData.personalDetails.jobTitle || 'Job Title'}</p>

                        <div className="contact-info">
                            {resumeData.personalDetails.email && <span>{resumeData.personalDetails.email}</span>}
                            {resumeData.personalDetails.phone && <span>{resumeData.personalDetails.phone}</span>}
                            {resumeData.personalDetails.address && <span>{resumeData.personalDetails.address}</span>}
                        </div>
                        <div className="contact-info" style={{ marginTop: '0.25rem' }}>
                            {resumeData.personalDetails.githubLink && (
                                <span>
                                    <a href={resumeData.personalDetails.githubLink} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                                        {resumeData.personalDetails.githubLink.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "").replace(/\/$/, "")}
                                    </a>
                                </span>
                            )}
                            {resumeData.personalDetails.linkedinLink && (
                                <span>
                                    <a href={resumeData.personalDetails.linkedinLink} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>
                                        {resumeData.personalDetails.linkedinLink.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "").replace(/\/$/, "")}
                                    </a>
                                </span>
                            )}
                        </div>
                    </header>

                    {resumeData.personalDetails.summary && (
                        <section className="resume-section">
                            <h4>Profile Summary</h4>
                            <div className="divider"></div>
                            <p className="summary-text">{resumeData.personalDetails.summary}</p>
                        </section>
                    )}

                    {resumeData.experience.length > 0 && (
                        <section className="resume-section">
                            <h4>Experience</h4>
                            <div className="divider"></div>
                            {resumeData.experience.map((exp, i) => (
                                <div key={i} className="preview-item">
                                    <div className="preview-item-header">
                                        <span className="item-title">{exp.position}</span>
                                        <span className="item-date">{exp.startDate} - {exp.endDate}</span>
                                    </div>
                                    <div className="item-subtitle">{exp.company}</div>
                                    <p className="item-desc">{exp.description}</p>
                                </div>
                            ))}
                        </section>
                    )}

                    {resumeData.projects.length > 0 && (
                        <section className="resume-section">
                            <h4>Projects</h4>
                            <div className="divider"></div>
                            {resumeData.projects.map((proj, i) => (
                                <div key={i} className="preview-item">
                                    <div className="preview-item-header">
                                        <span className="item-title">{proj.title}</span>
                                        {proj.link && <span className="item-link">{proj.link}</span>}
                                    </div>
                                    <p className="item-desc">{proj.description}</p>
                                </div>
                            ))}
                        </section>
                    )}

                    {resumeData.skills.length > 0 && (
                        <section className="resume-section">
                            <h4>Technical Skills</h4>
                            <div className="divider"></div>
                            <ul className="preview-skills-bulleted">
                                {resumeData.skills.map((skill, i) => (
                                    <li key={i} className="skill-bullet-item">
                                        <div className="preview-item-header">
                                            <span className="item-title">{skill.name}</span>
                                            {skill.level && <span className="item-date">{skill.level}</span>}
                                        </div>
                                        {skill.description && <p className="item-desc">{skill.description}</p>}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {resumeData.education.length > 0 && (
                        <section className="resume-section">
                            <h4>Education</h4>
                            <div className="divider"></div>
                            {resumeData.education.map((edu, i) => (
                                <div key={i} className="preview-item">
                                    <div className="preview-item-header">
                                        <span className="item-title">{edu.degree}</span>
                                        <span className="item-date">{edu.year}</span>
                                    </div>
                                    <div className="item-subtitle">{edu.school}</div>
                                </div>
                            ))}
                        </section>
                    )}

                    {resumeData.certifications.length > 0 && (
                        <section className="resume-section">
                            <h4>Certifications</h4>
                            <div className="divider"></div>
                            {resumeData.certifications.map((cert, i) => (
                                <div key={i} className="preview-item">
                                    <div className="preview-item-header">
                                        <span className="item-title">{cert.name}</span>
                                        <span className="item-date">{cert.year}</span>
                                    </div>
                                    <div className="item-subtitle">{cert.issuedBy}</div>
                                </div>
                            ))}
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ResumeBuilder;
