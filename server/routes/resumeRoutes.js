const express = require('express');
const { generateAIContent, createResume, getResumes } = require('../controllers/resumeController');
const router = express.Router();

router.post('/generate', generateAIContent);
router.route('/')
    .get(getResumes)
    .post(createResume);

module.exports = router;
