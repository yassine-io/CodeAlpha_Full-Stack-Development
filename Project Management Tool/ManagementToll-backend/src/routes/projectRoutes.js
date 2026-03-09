const express = require('express');
const { getProjects, createProject, getProjectById, addMember } = require('../controllers/projectController');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/')
    .get(protect, getProjects)
    .post(protect, createProject);

router.route('/:id')
    .get(protect, getProjectById);

router.post('/:projectId/members', protect, addMember);

module.exports = router;
