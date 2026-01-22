const express = require('express');
const {
  createSubmission,
  getSubmissions,
  gradeSubmission,
} = require('../controllers/submissionController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/', authorize('student'), createSubmission);
router.get('/assignment/:assignmentId', getSubmissions);
router.put('/:id/grade', authorize('teacher'), gradeSubmission);

module.exports = router;

