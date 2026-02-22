const express = require('express');
const { createProject, getProjects, joinProject, createTask, getTasks, updateTaskStatus, getNotifications, markNotificationRead } = require('../controllers/projectController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.route('/projects').post(protect, admin, createProject).get(protect, getProjects);
router.route('/projects/join').post(protect, joinProject);
router.route('/tasks').post(protect, admin, createTask).get(protect, getTasks);
router.route('/tasks/:id/status').put(protect, updateTaskStatus);
router.route('/notifications').get(protect, getNotifications);
router.route('/notifications/:id/read').put(protect, markNotificationRead);

module.exports = router;
