const mongoose = require('mongoose');

const MaterialSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true,
    },
    content: {
        type: String,
        required: [true, 'Please add content'],
    },
    classroom: {
        type: mongoose.Schema.ObjectId,
        ref: 'Classroom',
        required: true,
    },
    teacher: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true,
    },
    attachments: [
        {
            name: String,
            url: String,
        },
    ],
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Material', MaterialSchema);
