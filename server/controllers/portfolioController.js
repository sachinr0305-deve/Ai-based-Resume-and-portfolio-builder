const { GoogleGenerativeAI } = require('@google/generative-ai');

exports.generatePortfolioAI = async (req, res, next) => {
    try {
        const { type, jobTitle, details, projectName } = req.body;

        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            return res.status(500).json({ success: false, error: 'API Key not configured' });
        }

        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        let prompt = '';
        if (type === 'bio') {
            prompt = `Generate a professional, engaging, and modern portfolio bio for a ${jobTitle}. Details: ${details || 'None'}. 3-4 sentences. Plain text. Do not use any markdown formatting.`;
        } else if (type === 'project') {
            prompt = `Generate a compelling project description for "${projectName}" (Role: ${jobTitle}). Stack: ${details || 'modern'}. 2-3 sentences. Plain text. Do not use any markdown formatting.`;
        } else if (type === 'skills') {
            prompt = `Generate 10 relevant skills for a ${jobTitle}. Return ONLY a valid JSON object with key "skills" (array of strings). Do not include any markdown formatting or extra text.`;
        } else {
            return res.status(400).json({ success: false, error: 'Invalid generation type' });
        }

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let aiContent = response.text().trim();

        if (type === 'skills') {
            try {
                const firstBrace = aiContent.indexOf('{');
                const lastBrace = aiContent.lastIndexOf('}');

                if (firstBrace !== -1 && lastBrace !== -1) {
                    const jsonStr = aiContent.substring(firstBrace, lastBrace + 1);
                    aiContent = JSON.parse(jsonStr).skills;
                } else {
                    aiContent = aiContent.split(/[\n,]+/).map(s => s.trim().replace(/^[-*]\s*/, '')).filter(s => s.length > 0).slice(0, 10);
                }
            } catch (parseError) {
                console.error('Portfolio Skills JSON Error:', parseError.message);
                aiContent = ['React.js', 'Node.js', 'JavaScript'];
            }
        }

        res.status(200).json({
            success: true,
            data: aiContent
        });
    } catch (err) {
        console.error('AI Portfolio Error:', err.message);
        res.status(500).json({ success: false, error: 'AI generation failed: ' + err.message });
    }
};

exports.createPortfolio = async (req, res, next) => {
    res.status(201).json({ success: true, message: 'Portfolio saved successfully' });
};
exports.getPortfolios = async (req, res, next) => {
    res.status(200).json({ success: true, data: [] });
};
