const express = require('express');
const { generatePortfolioAI, createPortfolio, getPortfolios } = require('../controllers/portfolioController');
const router = express.Router();

router.post('/generate', generatePortfolioAI);
router.route('/')
    .get(getPortfolios)
    .post(createPortfolio);

module.exports = router;
