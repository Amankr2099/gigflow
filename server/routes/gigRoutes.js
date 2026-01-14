const express = require('express');
const router = express.Router();
const Gig = require('../models/Gig');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get all open gigs (with search)
// @route   GET /api/gigs
// @access  Public
router.get('/', async (req, res) => {
    const keyword = req.query.search
        ? {
            title: {
                $regex: req.query.search,
                $options: 'i',
            },
        }
        : {};

    const gigs = await Gig.find({ ...keyword, status: 'open' }).populate('ownerId', 'name email');
    res.json(gigs);
});

// @desc    Create a new gig
// @route   POST /api/gigs
// @access  Private
router.post('/', protect, async (req, res) => {
    const { title, description, budget } = req.body;

    if (!title || !description || !budget) {
        res.status(400).json({ message: 'Please add all fields' });
        return;
    }

    const gig = await Gig.create({
        title,
        description,
        budget,
        ownerId: req.user._id,
    });

    res.status(201).json(gig);
});

module.exports = router;
