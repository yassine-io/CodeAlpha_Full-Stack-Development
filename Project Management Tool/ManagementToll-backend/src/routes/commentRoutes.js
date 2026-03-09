const express = require('express');
const { getCommentsByTask, addComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/task/:taskId', protect, getCommentsByTask);
router.post('/task/:taskId', protect, addComment);

module.exports = router;
