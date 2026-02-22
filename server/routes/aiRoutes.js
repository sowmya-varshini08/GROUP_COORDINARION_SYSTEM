const express = require('express');
const { getAISuggestion } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/suggest', protect, getAISuggestion);

module.exports = router;
