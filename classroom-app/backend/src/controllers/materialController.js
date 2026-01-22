const Material = require('../models/Material');
const Classroom = require('../models/Classroom');

// @desc    Create material
// @route   POST /api/materials
// @access  Private
exports.createMaterial = async (req, res) => {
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

        const isTeacher = classRoom.teacher.toString() === req.user.id;
        if (!isTeacher) {
            return res.status(403).json({
                success: false,
                message: 'Only teachers can create materials',
            });
        }

        const material = await Material.create({
            title,
            content,
            classroom,
            teacher: req.user.id,
            attachments: attachments || [],
        });

        res.status(201).json({
            success: true,
            data: material,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Get materials for classroom
// @route   GET /api/materials/classroom/:classroomId
// @access  Private
exports.getMaterials = async (req, res) => {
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
                message: 'Not authorized to view materials',
            });
        }

        const materials = await Material.find({
            classroom: classroomId,
        }).sort('-createdAt');

        res.status(200).json({
            success: true,
            count: materials.length,
            data: materials,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Delete material
// @route   DELETE /api/materials/:id
// @access  Private
exports.deleteMaterial = async (req, res) => {
    try {
        const material = await Material.findById(req.params.id);

        if (!material) {
            return res.status(404).json({
                success: false,
                message: 'Material not found',
            });
        }

        // Verify user is teacher
        const classRoom = await Classroom.findById(material.classroom);
        const isTeacher = classRoom.teacher.toString() === req.user.id;

        if (!isTeacher) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this material',
            });
        }

        await material.deleteOne();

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
