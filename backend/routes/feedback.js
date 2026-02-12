const express = require('express');
const router = express.Router();
const Feedback = require('../models/Feedback');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect } = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

// @route   POST /api/feedback
// @desc    Submit feedback for an event
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        const { eventId, rating, message } = req.body;

        // check if data exists
        if (!eventId || !rating || !message) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Validate Event
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Check if event date has passed
        if (new Date(event.date) > new Date()) {
            return res.status(400).json({ message: 'Cannot give feedback before the event has occurred' });
        }

        // Check if user is registered for the event (Leader) or verify member? 
        // We only track registrations by User ID for leaders. Members are just emails.
        // But `getUserRegistrations` returns registrations where `user: req.user.id`.
        // So currently only the person who technically "registered" (paid/clicked) can give feedback easily?
        // Or if I added the user to `registeredEvents` array, I can check that?
        // Let's check Registration model.

        // Actually, we can check if a Registration exists for this user and event.
        const registration = await Registration.findOne({
            user: req.user.id,
            event: eventId
        });

        // Also check if they were a member? 
        // For members, `user` field isn't set on Registration doc (it's the leader).
        // But members get their own notifications?
        // If they verified, maybe we can find them?
        // The prompt says "registered events".
        // Use `Registration.findOne` is safe for the Leader.
        // For members, it's harder unless we link them better.
        // I'll stick to `Registration` check for now.

        if (!registration) {
            // Fallback: Check if they are in `teamMembers` and verified?
            // This requires searching all registrations for this event where teamMembers.email == user.email
            const userEmail = req.user.email;
            const memberRegistration = await Registration.findOne({
                event: eventId,
                'teamMembers.email': userEmail,
                'teamMembers.verificationStatus': 'verified'
            });

            if (!memberRegistration) {
                return res.status(403).json({ message: 'You must be registered and verified to give feedback' });
            }
        }

        // Check if already submitted
        const existingFeedback = await Feedback.findOne({
            user: req.user.id,
            event: eventId
        });

        if (existingFeedback) {
            return res.status(400).json({ message: 'You have already submitted feedback for this event' });
        }

        const feedback = await Feedback.create({
            user: req.user.id,
            event: eventId,
            rating,
            message
        });

        res.status(201).json({
            success: true,
            data: feedback,
            message: 'Feedback submitted successfully'
        });

    } catch (error) {
        console.error("Feedback submission error:", error);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/feedback/event/:eventId
// @desc    Get feedback for an event
// @access  Public (or Private?)
router.get('/event/:eventId', validateObjectId('eventId'), async (req, res) => {
    try {
        const feedbacks = await Feedback.find({ event: req.params.eventId })
            .populate('user', 'name')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: feedbacks.length,
            data: feedbacks
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
