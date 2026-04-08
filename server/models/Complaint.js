const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    description: {
        type: String,
    },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    imageUrl: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
        enum: ['Pothole', 'Streetlight', 'Drainage', 'Garbage', 'Other'],
    },
    status: {
        type: String,
        enum: ['Pending', 'In Progress', 'Resolved'],
        default: 'Pending',
    },
    department: {
        type: String, // Assigned by Admin
        default: 'Unassigned',
    },
    resolutionProofUrl: {
        type: String, // Image URL of the resolved issue
    },
}, { timestamps: true });

module.exports = mongoose.model('Complaint', ComplaintSchema);
