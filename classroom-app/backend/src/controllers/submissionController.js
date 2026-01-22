const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const Classroom = require('../models/Classroom');

// @desc    Submit assignment
// @route   POST /api/submissions
// @access  Private/Student
exports.createSubmission = async (req, res) => {
  try {
    const { assignment, content, attachments } = req.body;

    if (!assignment) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an assignment ID',
      });
    }

    // Verify assignment exists
    const assignmentDoc = await Assignment.findById(assignment);
    if (!assignmentDoc) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    // Verify student is enrolled
    const classRoom = await Classroom.findById(assignmentDoc.classroom);
    if (!classRoom.students.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this class',
      });
    }

    // Create or update submission
    let submission = await Submission.findOne({
      assignment,
      student: req.user.id,
    });

    if (submission) {
      submission.content = content || submission.content;
      submission.attachments = attachments || submission.attachments;
      submission.status = 'turned_in';
      submission.submittedAt = new Date();
      await submission.save();
    } else {
      submission = await Submission.create({
        assignment,
        student: req.user.id,
        classroom: assignmentDoc.classroom,
        content: content || '',
        attachments: attachments || [],
        status: 'turned_in',
        submittedAt: new Date(),
      });
    }

    const populatedSubmission = await Submission.findById(submission._id)
      .populate('student', 'name email')
      .populate('assignment', 'title points dueDate');

    res.status(201).json({
      success: true,
      data: populatedSubmission,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get submissions for assignment
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private
exports.getSubmissions = async (req, res) => {
  try {
    const { assignmentId } = req.params;

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    const classRoom = await Classroom.findById(assignment.classroom);
    const isTeacher = classRoom.teacher.toString() === req.user.id;
    const isStudent = classRoom.students.includes(req.user.id);

    if (!isTeacher && !isStudent) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view submissions',
      });
    }

    let query = { assignment: assignmentId };
    if (isStudent && !isTeacher) {
      query.student = req.user.id;
    }

    const submissions = await Submission.find(query)
      .populate('student', 'name email')
      .populate('assignment', 'title points dueDate')
      .sort('-submittedAt');

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Grade submission
// @route   PUT /api/submissions/:id/grade
// @access  Private/Teacher
exports.gradeSubmission = async (req, res) => {
  try {
    const { grade, feedback } = req.body;

    const submission = await Submission.findById(req.params.id)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found',
      });
    }

    // Verify user is the teacher
    const classRoom = await Classroom.findById(submission.classroom);
    if (classRoom.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to grade this submission',
      });
    }

    submission.grade = grade;
    submission.feedback = feedback || '';
    submission.status = 'returned';
    submission.gradedAt = new Date();
    await submission.save();

    const populatedSubmission = await Submission.findById(submission._id)
      .populate('student', 'name email')
      .populate('assignment', 'title points dueDate');

    res.status(200).json({
      success: true,
      data: populatedSubmission,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

