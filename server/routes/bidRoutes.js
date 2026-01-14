const express = require('express');
const router = express.Router();
const Bid = require('../models/Bid');
const Gig = require('../models/Gig');
const { protect } = require('../middleware/authMiddleware');
const mongoose = require('mongoose');

// @desc    Place a bid
// @route   POST /api/bids
// @access  Private
router.post('/', protect, async (req, res) => {
    const { gigId, message, price } = req.body;

    const gig = await Gig.findById(gigId);

    if (!gig) {
        res.status(404).json({ message: 'Gig not found' });
        return;
    }

    if (gig.status !== 'open') {
        res.status(400).json({ message: 'Gig is not open for bidding' });
        return;
    }

    if (gig.ownerId.toString() === req.user._id.toString()) {
        res.status(400).json({ message: 'You cannot bid on your own gig' });
        return;
    }

    const bid = await Bid.create({
        gigId,
        freelancerId: req.user._id,
        message,
        price,
    });

    res.status(201).json(bid);
});

// @desc    Get bids for a gig
// @route   GET /api/bids/:gigId
// @access  Private (Owner only)
router.get('/:gigId', protect, async (req, res) => {
    const gig = await Gig.findById(req.params.gigId);

    if (!gig) {
        res.status(404).json({ message: 'Gig not found' });
        return;
    }

    if (gig.ownerId.toString() !== req.user._id.toString()) {
        res.status(401).json({ message: 'Not authorized' });
        return;
    }

    const bids = await Bid.find({ gigId: req.params.gigId }).populate('freelancerId', 'name email');
    res.json(bids);
});

// @desc    Hire a freelancer (Atomic transaction)
// @route   PATCH /api/bids/:bidId/hire
// @access  Private (Owner only)
router.patch('/:bidId/hire', protect, async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const bid = await Bid.findById(req.params.bidId).session(session);

        if (!bid) {
            await session.abortTransaction();
            session.endSession();
            res.status(404).json({ message: 'Bid not found' });
            return;
        }

        const gig = await Gig.findById(bid.gigId).session(session);

        if (!gig) {
            await session.abortTransaction();
            session.endSession();
            res.status(404).json({ message: 'Gig not found' });
            return;
        }

        if (gig.ownerId.toString() !== req.user._id.toString()) {
            await session.abortTransaction();
            session.endSession();
            res.status(401).json({ message: 'Not authorized' });
            return;
        }

        if (gig.status !== 'open') {
            await session.abortTransaction();
            session.endSession();
            res.status(400).json({ message: 'Gig is already assigned' });
            return;
        }

        // 1. Update Gig status
        gig.status = 'assigned';
        await gig.save({ session });

        // 2. Update chosen Bid status
        bid.status = 'hired';
        await bid.save({ session });

        // 3. Reject all other bids for this gig
        await Bid.updateMany(
            { gigId: gig._id, _id: { $ne: bid._id } },
            { status: 'rejected' },
            { session }
        );

        await session.commitTransaction();
        session.endSession();

        // Emit socket event
        const io = req.app.get('io');
        io.to(bid.freelancerId.toString()).emit('notification', {
            message: `You have been hired for ${gig.title}!`,
        });

        res.json({ message: 'Freelancer hired successfully' });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
