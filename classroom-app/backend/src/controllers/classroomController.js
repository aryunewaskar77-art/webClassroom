const Classroom = require('../models/Classroom');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const crypto = require('crypto');

// Generate unique class code
const generateClassCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

// @desc    Create classroom
// @route   POST /api/classrooms
// @access  Private/Teacher or Admin
exports.createClassroom = async (req, res) => {
  try {
    const { name, section, subject, room, description, theme } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a class name',
      });
    }

    // Generate unique class code
    let classCode;
    let isUnique = false;
    while (!isUnique) {
      classCode = generateClassCode();
      const exists = await Classroom.findOne({ classCode });
      if (!exists) isUnique = true;
    }

    const classroom = await Classroom.create({
      name,
      section,
      subject,
      room,
      description,
      theme: theme || '#1a73e8',
      classCode,
      teacher: req.user.id,
      students: [],
    });

    res.status(201).json({
      success: true,
      data: classroom,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all classrooms for user
// @route   GET /api/classrooms
// @access  Private
exports.getClassrooms = async (req, res) => {
  try {
    let classrooms;
    if (req.user.role === 'admin') {
      classrooms = await Classroom.find({})
        .populate('teacher', 'name email')
        .populate('students', 'name email')
        .sort('-createdAt');
    } else if (req.user.role === 'teacher') {
      classrooms = await Classroom.find({ teacher: req.user.id })
        .populate('teacher', 'name email')
        .populate('students', 'name email')
        .sort('-createdAt');
    } else {
      classrooms = await Classroom.find({ students: req.user.id })
        .populate('teacher', 'name email')
        .populate('students', 'name email')
        .sort('-createdAt');
    }

    res.status(200).json({
      success: true,
      count: classrooms.length,
      data: classrooms,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single classroom
// @route   GET /api/classrooms/:id
// @access  Private
exports.getClassroom = async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found',
      });
    }

    // Check if user has access
    const hasAccess =
      req.user.role === 'admin' ||
      classroom.teacher._id.toString() === req.user.id ||
      classroom.students.some(
        (student) => student._id.toString() === req.user.id
      );

    if (!hasAccess) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this classroom',
      });
    }

    res.status(200).json({
      success: true,
      data: classroom,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Join classroom by code
// @route   POST /api/classrooms/join
// @access  Private/Student
exports.joinClassroom = async (req, res) => {
  try {
    const { classCode } = req.body;

    if (!classCode) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a class code',
      });
    }

    const classroom = await Classroom.findOne({
      classCode: classCode.toUpperCase(),
    });

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Invalid class code',
      });
    }

    // Check if student is already enrolled
    if (classroom.students.includes(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this class',
      });
    }

    classroom.students.push(req.user.id);
    await classroom.save();

    // Create mission submission records for the new student
    const assignments = await Assignment.find({ classroom: classroom._id });
    if (assignments.length > 0) {
      const submissions = assignments.map(assignment => ({
        assignment: assignment._id,
        student: req.user.id,
        classroom: classroom._id,
        status: 'missing',
      }));
      await Submission.insertMany(submissions);
    }

    const updatedClassroom = await Classroom.findById(classroom._id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(200).json({
      success: true,
      data: updatedClassroom,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update classroom
// @route   PUT /api/classrooms/:id
// @access  Private/Teacher
exports.updateClassroom = async (req, res) => {
  try {
    let classroom = await Classroom.findById(req.params.id);

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found',
      });
    }

    // Make sure user is the teacher or admin
    if (classroom.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this classroom',
      });
    }

    classroom = await Classroom.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.status(200).json({
      success: true,
      data: classroom,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete classroom
// @route   DELETE /api/classrooms/:id
// @access  Private/Teacher
exports.deleteClassroom = async (req, res) => {
  try {
    const classroom = await Classroom.findById(req.params.id);

    if (!classroom) {
      return res.status(404).json({
        success: false,
        message: 'Classroom not found',
      });
    }

    // Make sure user is the teacher or admin
    if (classroom.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this classroom',
      });
    }

    await classroom.deleteOne();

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

