const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Classroom = require('../models/Classroom');

// @desc    Create assignment
// @route   POST /api/assignments
// @access  Private/Teacher
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, classroom, type, points, dueDate } = req.body;

    if (!title || !classroom || !dueDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, classroom, and due date',
      });
    }

    // Verify classroom exists and user is teacher
    const classRoom = await Classroom.findById(classroom);
    if (!classRoom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found',
      });
    }

    if (classRoom.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create assignments in this classroom',
      });
    }

    const assignment = await Assignment.create({
      title,
      description,
      classroom,
      teacher: req.user.id,
      type: type || 'assignment',
      points: points || 100,
      dueDate,
      attachments: req.body.attachments || [],
    });

    // Create submission records for all students
    const submissions = classRoom.students.map((studentId) => ({
      assignment: assignment._id,
      student: studentId,
      classroom: classroom,
      status: 'missing',
    }));

    await Submission.insertMany(submissions);

    const populatedAssignment = await Assignment.findById(assignment._id)
      .populate('teacher', 'name email')
      .populate('classroom', 'name');

    res.status(201).json({
      success: true,
      data: populatedAssignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get assignments for classroom
// @route   GET /api/assignments/classroom/:classroomId
// @access  Private
exports.getAssignments = async (req, res) => {
  try {
    const { classroomId } = req.params;

    // Verify user has access to classroom
    const classRoom = await Classroom.findById(classroomId);
    if (!classRoom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found',
      });
    }

    const hasAccess =
      classRoom.teacher.toString() === req.user.id ||
      classRoom.students.includes(req.user.id);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view assignments in this classroom',
      });
    }

    let assignments = await Assignment.find({ classroom: classroomId })
      .populate('teacher', 'name email')
      .sort('-createdAt');

    // Attach student's submission to each assignment
    const assignmentsWithSubmissions = await Promise.all(
      assignments.map(async (assignment) => {
        const submission = await Submission.findOne({
          assignment: assignment._id,
          student: req.user.id,
        }).populate('student', 'name email');

        const assignmentObj = assignment.toObject();
        assignmentObj.submissions = submission ? [submission] : [];
        return assignmentObj;
      })
    );

    res.status(200).json({
      success: true,
      count: assignmentsWithSubmissions.length,
      data: assignmentsWithSubmissions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single assignment
// @route   GET /api/assignments/:id
// @access  Private
exports.getAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('classroom', 'name');

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    // Verify access
    const classRoom = await Classroom.findById(assignment.classroom._id);
    const hasAccess =
      classRoom.teacher.toString() === req.user.id ||
      classRoom.students.includes(req.user.id);

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this assignment',
      });
    }

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update assignment
// @route   PUT /api/assignments/:id
// @access  Private/Teacher
exports.updateAssignment = async (req, res) => {
  try {
    let assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    // Verify user is the teacher
    if (assignment.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this assignment',
      });
    }

    assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('teacher', 'name email')
      .populate('classroom', 'name');

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/assignments/:id
// @access  Private/Teacher
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found',
      });
    }

    // Verify user is the teacher
    if (assignment.teacher.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this assignment',
      });
    }

    // Delete associated submissions
    await Submission.deleteMany({ assignment: assignment._id });

    await assignment.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

