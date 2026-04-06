const Resume = require('../models/Resume');
const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.generateAIContent = async (req, res, next) => {
    try {
        const { action, jobTitle, details, content } = req.body;

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            return res.status(500).json({ success: false, error: 'API Key not configured' });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        let prompt = '';
        if (action === 'summary') {
            prompt = `Generate a professional resume summary and a list of 5 key skills for a ${jobTitle}. Context: ${details || 'none'}. 
            CRITICAL: Return ONLY a valid JSON object with "summary" (string) and "skills" (array of strings). Do not include any markdown formatting or extra text.`;
        } else if (action === 'suggest_roles') {
            const basePrompt = jobTitle 
                ? `Generate a list of 8 professional job titles related to or expanding upon "${jobTitle}".`
                : `Generate a list of 8 diverse and popular job titles in the tech industry explicitly including Web Developer, Software Developer, Data Scientist, Data Analyst, and other related roles (e.g. Frontend/Backend/Full Stack Developer, Machine Learning Engineer).`;
            prompt = `${basePrompt} 
            CRITICAL: Return ONLY a valid JSON object with "roles" (array of strings). Do not include any markdown formatting or extra text.`;
        } else {
            return res.status(400).json({ success: false, error: 'Invalid AI action' });
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let text = response.text().trim();

        let aiData;
        try {
            const firstBrace = text.indexOf('{');
            const lastBrace = text.lastIndexOf('}');

            if (firstBrace !== -1 && lastBrace !== -1) {
                const jsonStr = text.substring(firstBrace, lastBrace + 1);
                aiData = JSON.parse(jsonStr);
            } else {
                if (action === 'summary') {
                    aiData = {
                        summary: text,
                        skills: []
                    };
                } else if (action === 'suggest_roles') {
                    aiData = {
                        roles: ['Web Developer', 'Software Developer', 'Data Scientist', 'Data Analyst', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Machine Learning Engineer']
                    };
                } else {
                    throw new Error('No JSON object found in AI response');
                }
            }
        } catch (parseError) {
            console.error('JSON Parse Error:', parseError.message);
            if (action === 'summary') {
                aiData = {
                    summary: text.substring(0, 500),
                    skills: ['AI Generated']
                };
            } else if (action === 'suggest_roles') {
                aiData = {
                    roles: ['Web Developer', 'Software Developer', 'Data Scientist', 'Data Analyst', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'Machine Learning Engineer']
                };
            } else {
                throw new Error('Failed to parse AI response as JSON: ' + parseError.message);
            }
        }

        res.status(200).json({
            success: true,
            data: aiData
        });
    } catch (err) {
        console.error('AI Error:', err.message);
        res.status(500).json({ success: false, error: 'AI processing failed: ' + err.message });
    }
};

exports.createResume = async (req, res, next) => {
    try {
        const resume = await Resume.create(req.body);
        res.status(201).json({ success: true, data: resume });
    } catch (err) {
        res.status(400).json({ success: false, error: err.message });
    }
};
exports.getResumes = async (req, res, next) => {
    try {
        const resumes = await Resume.find();
        res.status(200).json({ success: true, count: resumes.length, data: resumes });
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};
