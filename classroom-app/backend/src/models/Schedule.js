const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
    classroom: {
        type: String, // Changed from ObjectId to String to support 'global-school-schedule'
        required: true,
    },
    days: {
        type: [String],
        default: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    },
    timeSlots: {
        type: [String],
        default: ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'],
    },
    grid: {
        type: Map,
        of: String, // Store classId as string
        default: {},
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Schedule', scheduleSchema);
