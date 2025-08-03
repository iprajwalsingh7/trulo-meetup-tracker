const express = require('express');
const Meetup = require('../models/Meetup');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Create a new meetup
router.post('/', async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      scheduledTime,
      duration,
      isPrivate,
      settings
    } = req.body;

    const meetup = new Meetup({
      title,
      description,
      creator: req.user._id,
      location,
      scheduledTime,
      duration,
      isPrivate,
      settings,
      participants: [{
        user: req.user._id,
        status: 'accepted'
      }]
    });

    await meetup.save();
    await meetup.populate('creator', 'username displayName avatar');
    await meetup.populate('participants.user', 'username displayName avatar');

    res.status(201).json({
      message: 'Meetup created successfully',
      meetup
    });
  } catch (error) {
    console.error('Create meetup error:', error);
    res.status(500).json({ message: 'Server error creating meetup' });
  }
});

// Get user's meetups
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    
    let query = {
      $or: [
        { creator: req.user._id },
        { 'participants.user': req.user._id }
      ]
    };

    if (status) {
      query.status = status;
    }

    const meetups = await Meetup.find(query)
      .populate('creator', 'username displayName avatar')
      .populate('participants.user', 'username displayName avatar')
      .sort({ scheduledTime: -1 });

    res.json({ meetups });
  } catch (error) {
    console.error('Get meetups error:', error);
    res.status(500).json({ message: 'Server error fetching meetups' });
  }
});

// Get a specific meetup
router.get('/:id', async (req, res) => {
  try {
    const meetup = await Meetup.findById(req.params.id)
      .populate('creator', 'username displayName avatar')
      .populate('participants.user', 'username displayName avatar');

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    // Check if user is participant or creator
    const isParticipant = meetup.participants.some(p => 
      p.user._id.toString() === req.user._id.toString()
    );
    const isCreator = meetup.creator._id.toString() === req.user._id.toString();

    if (!isParticipant && !isCreator) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({ meetup });
  } catch (error) {
    console.error('Get meetup error:', error);
    res.status(500).json({ message: 'Server error fetching meetup' });
  }
});

// Join meetup by invite code
router.post('/join/:inviteCode', async (req, res) => {
  try {
    const meetup = await Meetup.findOne({ inviteCode: req.params.inviteCode })
      .populate('creator', 'username displayName avatar')
      .populate('participants.user', 'username displayName avatar');

    if (!meetup) {
      return res.status(404).json({ message: 'Invalid invite code' });
    }

    // Check if user is already a participant
    const existingParticipant = meetup.participants.find(p => 
      p.user._id.toString() === req.user._id.toString()
    );

    if (existingParticipant) {
      if (existingParticipant.status === 'accepted') {
        return res.status(400).json({ message: 'You are already part of this meetup' });
      } else {
        // Update status to accepted
        existingParticipant.status = 'accepted';
      }
    } else {
      // Add new participant
      meetup.participants.push({
        user: req.user._id,
        status: 'accepted'
      });
    }

    await meetup.save();
    await meetup.populate('participants.user', 'username displayName avatar');

    res.json({
      message: 'Successfully joined meetup',
      meetup
    });
  } catch (error) {
    console.error('Join meetup error:', error);
    res.status(500).json({ message: 'Server error joining meetup' });
  }
});

// Invite users to meetup
router.post('/:id/invite', async (req, res) => {
  try {
    const { userIds } = req.body;
    const meetup = await Meetup.findById(req.params.id);

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    // Check if user is creator
    if (meetup.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only creator can invite users' });
    }

    // Add new participants
    const newParticipants = [];
    for (const userId of userIds) {
      const existingParticipant = meetup.participants.find(p => 
        p.user.toString() === userId
      );

      if (!existingParticipant) {
        meetup.participants.push({
          user: userId,
          status: 'invited'
        });
        newParticipants.push(userId);
      }
    }

    await meetup.save();
    await meetup.populate('participants.user', 'username displayName avatar');

    res.json({
      message: `Invited ${newParticipants.length} users to meetup`,
      meetup
    });
  } catch (error) {
    console.error('Invite users error:', error);
    res.status(500).json({ message: 'Server error inviting users' });
  }
});

// Update meetup status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const meetup = await Meetup.findById(req.params.id);

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    // Check if user is creator
    if (meetup.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only creator can update meetup status' });
    }

    meetup.status = status;
    await meetup.save();

    res.json({
      message: 'Meetup status updated',
      meetup
    });
  } catch (error) {
    console.error('Update meetup status error:', error);
    res.status(500).json({ message: 'Server error updating meetup' });
  }
});

// Leave meetup
router.delete('/:id/leave', async (req, res) => {
  try {
    const meetup = await Meetup.findById(req.params.id);

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    // Check if user is creator
    if (meetup.creator.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Creator cannot leave meetup. Delete it instead.' });
    }

    // Remove participant
    meetup.participants = meetup.participants.filter(p => 
      p.user.toString() !== req.user._id.toString()
    );

    await meetup.save();

    res.json({ message: 'Left meetup successfully' });
  } catch (error) {
    console.error('Leave meetup error:', error);
    res.status(500).json({ message: 'Server error leaving meetup' });
  }
});

// Delete meetup
router.delete('/:id', async (req, res) => {
  try {
    const meetup = await Meetup.findById(req.params.id);

    if (!meetup) {
      return res.status(404).json({ message: 'Meetup not found' });
    }

    // Check if user is creator
    if (meetup.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only creator can delete meetup' });
    }

    await Meetup.findByIdAndDelete(req.params.id);

    res.json({ message: 'Meetup deleted successfully' });
  } catch (error) {
    console.error('Delete meetup error:', error);
    res.status(500).json({ message: 'Server error deleting meetup' });
  }
});

module.exports = router;