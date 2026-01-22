const Announcement = require('../models/Announcement');
const Classroom = require('../models/Classroom');

// @desc    Create announcement
// @route   POST /api/announcements
// @access  Private
exports.createAnnouncement = async (req, res) => {
  try {
    const { title, content, classroom, attachments } = req.body;

    if (!title || !content || !classroom) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, content, and classroom',
      });
    }

    // Verify classroom access
    const classRoom = await Classroom.findById(classroom);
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
        message: 'Not authorized to create announcements in this classroom',
      });
    }

    const announcement = await Announcement.create({
      title,
      content,
      classroom,
      author: req.user.id,
      attachments: attachments || [],
    });

    const populatedAnnouncement = await Announcement.findById(
      announcement._id
    )
      .populate('author', 'name email')
      .populate('classroom', 'name');

    res.status(201).json({
      success: true,
      data: populatedAnnouncement,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get announcements for classroom
// @route   GET /api/announcements/classroom/:classroomId
// @access  Private
exports.getAnnouncements = async (req, res) => {
  try {
    const { classroomId } = req.params;

    // Verify access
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
        message: 'Not authorized to view announcements',
      });
    }

    const announcements = await Announcement.find({
      classroom: classroomId,
    })
      .populate('author', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: announcements.length,
      data: announcements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Delete announcement
// @route   DELETE /api/announcements/:id
// @access  Private
exports.deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);

    if (!announcement) {
      return res.status(404).json({
        success: false,
        message: 'Announcement not found',
      });
    }

    // Verify user is author or teacher
    const classRoom = await Classroom.findById(announcement.classroom);
    const isAuthor = announcement.author.toString() === req.user.id;
    const isTeacher = classRoom.teacher.toString() === req.user.id;

    if (!isAuthor && !isTeacher) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this announcement',
      });
    }

    await announcement.deleteOne();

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

