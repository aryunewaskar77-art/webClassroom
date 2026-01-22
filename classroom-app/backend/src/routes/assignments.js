const express = require('express');
const {
  createAssignment,
  getAssignments,
  getAssignment,
  updateAssignment,
  deleteAssignment,
} = require('../controllers/assignmentController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(authorize('teacher'), createAssignment);

router.get('/classroom/:classroomId', getAssignments);

router
  .route('/:id')
  .get(getAssignment)
  .put(authorize('teacher'), updateAssignment)
  .delete(authorize('teacher'), deleteAssignment);

module.exports = router;

