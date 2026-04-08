const Complaint = require('../models/Complaint');
const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// @desc    Create a new complaint
// @route   POST api/complaints
// @access  Private (Citizen)
exports.createComplaint = async (req, res) => {
    try {
        const { title, description, category, lat, lng } = req.body;

        // Check if image is uploaded
        if (!req.file) {
            return res.status(400).json({ message: 'Please upload an image' });
        }

        // Upload image to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: 'pothole_reports',
        });

        // Create complaint
        const complaint = new Complaint({
            user: req.user.id,
            title,
            description,
            category,
            location: {
                lat,
                lng,
            },
            imageUrl: result.secure_url,
        });

        await complaint.save();

        // Remove file from local uploads folder
        fs.unlinkSync(req.file.path);

        res.status(201).json(complaint);
    } catch (err) {
        console.error(err.message);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path); // Cleanup on error
        }
        res.status(500).send('Server Error');
    }
};

// @desc    Get current user's complaints
// @route   GET api/complaints/me
// @access  Private
exports.getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ user: req.user.id }).populate('user', 'name').sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get all complaints
// @route   GET api/complaints
// @access  Private
exports.getComplaints = async (req, res) => {
    try {
        const { lat, lng, radius, userId } = req.query;
        let query = {};
        
        const cleanUserId = userId ? String(userId).trim() : null;

        // NEW: If userId is 'me', use the ID from the token for security/correctness
        if (cleanUserId === 'me' || (cleanUserId && cleanUserId !== 'undefined' && cleanUserId !== 'null')) {
            query.user = cleanUserId === 'me' ? req.user.id : cleanUserId;
        } else if (cleanUserId === 'undefined' || cleanUserId === 'null') {
            return res.json([]);
        }
        // If userId is missing but we're in a situation where it should be there (like profile), we'd get all.
        // But the profile screen specifically sends it.

        let complaints = await Complaint.find(query).populate('user', 'name').sort({ createdAt: -1 });

        if (lat && lng && radius && radius !== 'all') {
            const R = 6371; // Earth radius in km
            const rad = parseFloat(radius);
            const userLat = parseFloat(lat);
            const userLng = parseFloat(lng);

            complaints = complaints.filter(c => {
                const dLat = (c.location.lat - userLat) * Math.PI / 180;
                const dLng = (c.location.lng - userLng) * Math.PI / 180;
                const a = 
                  Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(userLat * Math.PI / 180) * Math.cos(c.location.lat * Math.PI / 180) * 
                  Math.sin(dLng/2) * Math.sin(dLng/2);
                const distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
                return distance <= rad;
            });
        }
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

// @desc    Get single complaint
// @route   GET api/complaints/:id
// @access  Private
exports.getComplaintById = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id).populate('user', 'name');
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }
        res.json(complaint);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};


// @desc    Update complaint status/department (Admin only)
// @route   PUT api/complaints/:id
// @access  Private (Admin)
exports.updateComplaint = async (req, res) => {
    try {
        const { status, department } = req.body;

        let complaint = await Complaint.findById(req.params.id);
        if (!complaint) {
            return res.status(404).json({ message: 'Complaint not found' });
        }

        // Check if user is admin (Middleware should handle this, but double check role if needed)
        // Assuming req.user.role is populated by auth middleware
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Update fields
        if (status) complaint.status = status;
        if (department) complaint.department = department;

        // Check for resolution proof upload
        if (req.file) {
            const result = await cloudinary.uploader.upload(req.file.path, {
                folder: 'resolution_proofs',
            });
            complaint.resolutionProofUrl = result.secure_url;
            fs.unlinkSync(req.file.path);
        }

        await complaint.save();
        res.json(complaint);

    } catch (err) {
        console.error(err.message);
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }
        res.status(500).send('Server Error');
    }
};
