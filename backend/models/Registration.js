const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        event: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Event',
            required: true,
        },
        status: {
            type: String,
            enum: ['confirmed', 'pending', 'cancelled'],
            default: 'confirmed',
        },
        registrationDate: {
            type: Date,
            default: Date.now,
        },
        teamName: {
            type: String,
        },
        teamSize: {
            type: Number,
            default: 1,
        },
        teamLeader: {
            name: String,
            email: String,
            phone: String,
            college: String,
        },
        teamMembers: [
            {
                name: String,
                email: String,
                verificationStatus: {
                    type: String,
                    enum: ['pending', 'verified'],
                    default: 'pending',
                },
                verificationToken: String,
            }
        ],
    },
    {
        timestamps: true,
    }
);

// Prevent duplicate registrations
registrationSchema.index({ user: 1, event: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);
