const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        message: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ['registration', 'verification', 'verification_request', 'alert', 'info'],
            default: 'info',
        },
        read: {
            type: Boolean,
            default: false,
        },
        link: {
            type: String, // Optional link to redirect user
        },
        metadata: {
            type: Object, // Store extra data like verificationToken
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Notification', notificationSchema);
