const Schedule = require('../models/Schedule');
const Classroom = require('../models/Classroom');

// @desc    Get schedule for classroom
// @route   GET /api/schedules/:classroomId
// @access  Private
exports.getSchedule = async (req, res) => {
    try {
        const { classroomId } = req.params;

        let schedule = await Schedule.findOne({ classroom: classroomId });

        if (!schedule) {
            // Create a default schedule if not found
            schedule = await Schedule.create({
                classroom: classroomId,
            });
        }

        res.status(200).json({
            success: true,
            data: schedule,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

// @desc    Update schedule
// @route   PUT /api/schedules/:classroomId
// @access  Private/Teacher or Admin
exports.updateSchedule = async (req, res) => {
    try {
        const { classroomId } = req.params;
        const { grid } = req.body;

        if (classroomId !== 'global-school-schedule') {
            // Verify classroom exists
            const classroom = await Classroom.findById(classroomId);
            if (!classroom) {
                return res.status(404).json({
                    success: false,
                    message: 'Classroom not found',
                });
            }

            // Verify auth: teacher of class or admin
            if (classroom.teacher.toString() !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Not authorized to update this schedule',
                });
            }
        } else {
            // For global schedule, only allow admin (Principal)
            if (req.user.role !== 'admin') {
                return res.status(403).json({
                    success: false,
                    message: 'Only administrators can update the global schedule',
                });
            }
        }

        let schedule = await Schedule.findOne({ classroom: classroomId });

        if (schedule) {
            schedule.grid = grid || schedule.grid;
            schedule.updatedAt = Date.now();
            await schedule.save();
        } else {
            schedule = await Schedule.create({
                classroom: classroomId,
                grid: grid || {},
            });
        }

        res.status(200).json({
            success: true,
            data: schedule,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};
