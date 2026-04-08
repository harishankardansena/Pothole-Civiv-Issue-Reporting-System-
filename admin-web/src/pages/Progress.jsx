import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const Progress = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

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

    const downloadExcel = () => {
        const wb = XLSX.utils.book_new();

        // Helper to format data for Excel
        const formatData = (data) => data.map(item => ({
            Title: item.title,
            Category: item.category,
            Description: item.description,
            Status: item.status,
            Location: `Lat: ${item.location.lat}, Lng: ${item.location.lng}`,
            Date: new Date(item.createdAt).toLocaleDateString(),
            Image: item.imageUrl || 'N/A',
            ResolutionProof: item.resolutionProofUrl || 'N/A'
        }));

        // 1. Resolved Sheet
        const resolvedData = complaints.filter(c => c.status === 'Resolved');
        const wsResolved = XLSX.utils.json_to_sheet(formatData(resolvedData));
        XLSX.utils.book_append_sheet(wb, wsResolved, "Resolved");

        // 2. Ongoing Sheet (Pending + In Progress)
        const ongoingData = complaints.filter(c => c.status === 'Pending' || c.status === 'In Progress');
        const wsOngoing = XLSX.utils.json_to_sheet(formatData(ongoingData));
        XLSX.utils.book_append_sheet(wb, wsOngoing, "Ongoing");

        // 3. Categorywise Sheets
        const categories = [...new Set(complaints.map(c => c.category))];
        categories.forEach(category => {
            const categoryData = complaints.filter(c => c.category === category);
            const wsCategory = XLSX.utils.json_to_sheet(formatData(categoryData));
            // Sheet names must be <= 31 chars and cannot contain special characters like : \ / ? * [ ]
            const safeSheetName = category.substring(0, 31).replace(/[\[\]\?\*\\\/\:]/g, '');
            XLSX.utils.book_append_sheet(wb, wsCategory, safeSheetName || "Other");
        });

        XLSX.writeFile(wb, "Civic_Issues_Report.xlsx");
    };

    const stats = {
        total: complaints.length,
        resolved: complaints.filter(c => c.status === 'Resolved').length,
        inProgress: complaints.filter(c => c.status === 'In Progress').length,
        pending: complaints.filter(c => c.status === 'Pending').length,
    };

    if (loading) return <div className="p-6">Loading Progress Data...</div>;

    return (
        <div className="flex-col gap-4">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Service Progress</h1>
                    <p style={{ color: 'var(--text-muted)', margin: '0.25rem 0 0 0' }}>Insights and Data Export</p>
                </div>
                <button 
                    onClick={downloadExcel} 
                    className="btn-primary" 
                    style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '8px',
                        padding: '0.75rem 1.5rem',
                        fontSize: '1rem'
                    }}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v4"></path>
                        <polyline points="7 10 12 15 17 10"></polyline>
                        <line x1="12" y1="15" x2="12" y2="3"></line>
                    </svg>
                    Download Data
                </button>
            </div>

            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '1.5rem',
                marginBottom: '1rem'
            }}>
                <div className="card-container" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Issues</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0', color: 'var(--primary)' }}>{stats.total}</p>
                </div>
                <div className="card-container" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Resolved</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0', color: 'var(--success)' }}>{stats.resolved}</p>
                </div>
                <div className="card-container" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>In Progress</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0', color: 'var(--warning)' }}>{stats.inProgress}</p>
                </div>
                <div className="card-container" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Pending</h3>
                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: '0.5rem 0', color: 'var(--danger)' }}>{stats.pending}</p>
                </div>
            </div>

            <div className="card-container" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>Resolution Efficiency</h3>
                <div style={{ height: '40px', width: '100%', backgroundColor: 'var(--bg-main)', borderRadius: '20px', overflow: 'hidden', display: 'flex', boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)' }}>
                    <div 
                        style={{ 
                            width: `${(stats.resolved / stats.total) * 100 || 0}%`, 
                            backgroundColor: 'var(--success)', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            color: 'white', 
                            fontSize: '0.75rem', 
                            fontWeight: 'bold',
                            transition: 'width 0.5s ease-out'
                        }}
                    >
                        {stats.resolved > 0 && `${Math.round((stats.resolved / stats.total) * 100)}%`}
                    </div>
                    <div 
                        style={{ 
                            width: `${(stats.inProgress / stats.total) * 100 || 0}%`, 
                            backgroundColor: 'var(--warning)', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            color: 'white', 
                            fontSize: '0.75rem', 
                            fontWeight: 'bold',
                            transition: 'width 0.5s ease-out'
                        }}
                    >
                        {stats.inProgress > 0 && `${Math.round((stats.inProgress / stats.total) * 100)}%`}
                    </div>
                    <div 
                        style={{ 
                            width: `${(stats.pending / stats.total) * 100 || 0}%`, 
                            backgroundColor: 'var(--danger)', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center', 
                            color: 'white', 
                            fontSize: '0.75rem', 
                            fontWeight: 'bold',
                            transition: 'width 0.5s ease-out'
                        }}
                    >
                        {stats.pending > 0 && `${Math.round((stats.pending / stats.total) * 100)}%`}
                    </div>
                </div>
                
                <div style={{ display: 'flex', gap: '2rem', marginTop: '1.5rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--success)' }}></div>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Resolved Issues</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--warning)' }}></div>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Under Maintenance</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '12px', height: '12px', borderRadius: '3px', backgroundColor: 'var(--danger)' }}></div>
                        <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>New/Pending Reports</span>
                    </div>
                </div>
            </div>

            <div className="card-container" style={{ padding: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Data Export Information</h3>
                <p style={{ color: 'var(--text-muted)', lineHeight: '1.6' }}>
                    Export the current snapshots of all reported issues into a multi-sheet Excel document. 
                    This report includes:
                </p>
                <ul style={{ color: 'var(--text-muted)', paddingLeft: '1.5rem', marginTop: '1rem', lineHeight: '2' }}>
                    <li><strong>Active Overview:</strong> All resolved and ongoing tasks.</li>
                    <li><strong>Category Breakdown:</strong> Individual sheets for Pothole, Garbage, Streetlight, etc.</li>
                    <li><strong>Metadata:</strong> Precise GPS coordinates, timestamps, and proof links.</li>
                </ul>
            </div>
        </div>
    );
};

export default Progress;
