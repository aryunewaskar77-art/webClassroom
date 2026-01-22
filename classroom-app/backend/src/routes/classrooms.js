const express = require('express');
const {
  createClassroom,
  getClassrooms,
  getClassroom,
  joinClassroom,
  updateClassroom,
  deleteClassroom,
} = require('../controllers/classroomController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getClassrooms).post(authorize('teacher'), createClassroom);
router.post('/join', authorize('student'), joinClassroom);
router
  .route('/:id')
  .get(getClassroom)
  .put(authorize('teacher'), updateClassroom)
  .delete(authorize('teacher'), deleteClassroom);

module.exports = router;

