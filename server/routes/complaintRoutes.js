const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   POST api/complaints
// @desc    Create a complaint
// @access  Private
router.post('/', auth, upload.single('image'), complaintController.createComplaint);

// @route   GET api/complaints/me
// @desc    Get current user's complaints
// @access  Private
router.get('/me', auth, complaintController.getMyComplaints);

// @route   GET api/complaints
// @desc    Get all complaints
// @access  Private
router.get('/', auth, complaintController.getComplaints);

// @route   GET api/complaints/:id
// @desc    Get complaint by ID
// @access  Private
router.get('/:id', auth, complaintController.getComplaintById);

// @route   PUT api/complaints/:id
// @desc    Update complaint status/department (Admin)
// @access  Private (Admin)
router.put('/:id', auth, upload.single('resolutionProof'), complaintController.updateComplaint);

module.exports = router;
