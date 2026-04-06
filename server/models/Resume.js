const mongoose = require('mongoose');

const ResumeSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    personalDetails: {
        fullName: String,
        jobTitle: String,
        email: String,
        phone: String,
        address: String,
        githubLink: String,
        linkedinLink: String,
        summary: String
    },
    experience: [{
        company: String,
        position: String,
        startDate: String,
        endDate: String,
        description: String
    }],
    education: [{
        school: String,
        degree: String,
        year: String
    }],
    projects: [{
        title: String,
        description: String,
        link: String
    }],
    certifications: [{
        name: String,
        issuedBy: String,
        year: String
    }],
    skills: [{
        name: String,
        level: String,
        description: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Resume', ResumeSchema);
