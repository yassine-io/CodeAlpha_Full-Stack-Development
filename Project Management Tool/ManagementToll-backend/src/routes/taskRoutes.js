const express = require('express');
const { getTasksByProject, createTask, updateTaskStatus } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/project/:projectId', protect, getTasksByProject);
router.post('/project/:projectId', protect, createTask);
router.put('/:taskId', protect, updateTaskStatus);

module.exports = router;
