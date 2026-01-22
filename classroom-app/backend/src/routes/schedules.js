const express = require('express');
const { getSchedule, updateSchedule } = require('../controllers/scheduleController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/:classroomId')
    .get(getSchedule)
    .put(authorize('teacher', 'admin'), updateSchedule);

module.exports = router;
