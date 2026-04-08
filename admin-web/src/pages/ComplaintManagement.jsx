import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ComplaintManagement = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    // Use local state or context for auth token
    // const token = localStorage.getItem('token'); 

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/complaints', {
                headers: { 'x-auth-token': token }
            });
            setComplaints(response.data);
        } catch (error) {
            console.error('Error fetching complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            // Assuming we have a token for admin actions. For now simplified.
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/complaints/${id}`,
                { status: newStatus },
                { headers: { 'x-auth-token': token } }
            );
            fetchComplaints(); // Refresh list
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const getStatusBadgeClass = (status) => {
        switch (status) {
            case 'Resolved': return 'badge status-resolved';
            case 'In Progress': return 'badge status-in-progress';
            default: return 'badge status-pending';
        }
    };

    const uploadProof = async (id, file) => {
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('resolutionProof', file); // Assuming the backend expects 'resolutionProof'

            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/complaints/${id}/upload-proof`,
                formData,
                {
                    headers: {
                        'x-auth-token': token,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            fetchComplaints(); // Refresh list after upload
        } catch (error) {
            console.error('Error uploading proof:', error);
            alert('Failed to upload proof');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div style={{ padding: '20px' }}>Loading Data...</div>;

    return (
        <div className="flex-col gap-4">
            <h2>Complaint Management</h2>
            <div className="card-container p-0">
                <div className="table-container">
                    <table className="modern-table">
                        <thead>
                            <tr>
                                <th>Category</th>
                                <th>Description</th>
                                <th>Photo</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {complaints.map(complaint => (
                                <tr key={complaint._id}>
                                    <td>{complaint.category}</td>
                                    <td>
                                        <div style={{ maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {complaint.description}
                                        </div>
                                    </td>
                                    <td>
                                        {complaint.imageUrl ? (
                                            <a href={complaint.imageUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', width: '60px', height: '60px' }}>
                                                <img
                                                    src={complaint.imageUrl}
                                                    alt="Issue"
                                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-color)', transition: 'transform 0.2s ease, box-shadow 0.2s ease' }}
                                                    onMouseOver={(e) => { e.currentTarget.style.transform = 'scale(1.05)'; e.currentTarget.style.boxShadow = 'var(--shadow-md)'; }}
                                                    onMouseOut={(e) => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = 'none'; }}
                                                />
                                            </a>
                                        ) : (
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No Photo</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={getStatusBadgeClass(complaint.status)}>
                                            {complaint.status}
                                        </span>
                                    </td>
                                    <td>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <div className="flex items-center gap-2">
                                            <select
                                                value={complaint.status}
                                                onChange={(e) => updateStatus(complaint._id, e.target.value)}
                                                className="form-control"
                                                style={{ width: 'auto', padding: '0.4rem', fontSize: '0.875rem' }}
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Resolved">Resolved</option>
                                            </select>

                                            {complaint.status === 'Resolved' && !complaint.resolutionProofUrl && (
                                                <div>
                                                    <input
                                                        type="file"
                                                        id={`file-${complaint._id}`}
                                                        style={{ display: 'none' }}
                                                        onChange={(e) => uploadProof(complaint._id, e.target.files[0])}
                                                    />
                                                    <label
                                                        htmlFor={`file-${complaint._id}`}
                                                        className="btn-primary"
                                                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.875rem', cursor: 'pointer', display: 'inline-block', borderRadius: '8px', lineHeight: '1.5' }}
                                                    >
                                                        Upload Proof
                                                    </label>
                                                </div>
                                            )}
                                            {complaint.resolutionProofUrl && (
                                                <a
                                                    href={complaint.resolutionProofUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="badge status-resolved"
                                                    style={{ textDecoration: 'none', backgroundColor: 'transparent', border: '1px solid var(--success)' }}
                                                >
                                                    View Proof
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ComplaintManagement;
