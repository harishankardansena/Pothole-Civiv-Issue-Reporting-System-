import React, { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, HeatmapLayer, Marker, InfoWindow } from '@react-google-maps/api';
import axios from 'axios';

const containerStyle = {
    width: '100%',
    height: '65vh',
    borderRadius: '8px'
};

const center = {
    lat: 20.5937, // Default center (India or user's city)
    lng: 78.9629
};

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

const createMarkerIcon = (color, emoji) => {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="60" height="80" viewBox="0 0 60 80">
            <!-- Pulsing outer circle (Blinking effect) -->
            <circle cx="30" cy="55" r="5" fill="${color}" opacity="0.6">
                <animate attributeName="r" values="5; 20; 5" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.6; 0; 0.6" dur="1.5s" repeatCount="indefinite" />
            </circle>
            <!-- Solid inner base circle -->
            <circle cx="30" cy="55" r="4" fill="${color}"/>
            <!-- Marker Pin -->
            <g transform="translate(10, 15)">
                <path d="M20,0 C11.164,0 4,7.164 4,16 C4,25.4 18.6,39.2 19.3,39.9 C19.7,40.2 20.3,40.2 20.7,39.9 C21.4,39.2 36,25.4 36,16 C36,7.164 28.836,0 20,0 Z" fill="${color}"/>
                <circle cx="20" cy="15" r="10" fill="white"/>
                <text x="20" y="20" font-size="12" text-anchor="middle" font-family="sans-serif">${emoji}</text>
            </g>
        </svg>
    `;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const categoryMeta = {
    'Pothole': { color: '#E74C3C', emoji: '🕳️' },
    'Garbage': { color: '#27AE60', emoji: '🗑️' },
    'Streetlight': { color: '#F1C40F', emoji: '💡' },
    'Drainage': { color: '#3498DB', emoji: '💧' },
    'Other': { color: '#9B59B6', emoji: '📍' }
};

const categoryIcons = Object.fromEntries(
    Object.entries(categoryMeta).map(([cat, meta]) => [cat, createMarkerIcon(meta.color, meta.emoji)])
);

const Dashboard = () => {
    const [complaints, setComplaints] = useState([]);
    const [heatmapData, setHeatmapData] = useState([]);
    const [selectedComplaint, setSelectedComplaint] = useState(null);
    const [activeFilter, setActiveFilter] = useState('All');

    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.get('http://localhost:5000/api/complaints', {
                    headers: { 'x-auth-token': token }
                });

                // Extra safety check in case data is not an array
                if (Array.isArray(response.data)) {
                    setComplaints(response.data);

                    const points = response.data.map(complaint => ({
                        location: new window.google.maps.LatLng(complaint.location.lat, complaint.location.lng),
                        weight: 1
                    }));
                    setHeatmapData(points);
                } else {
                    console.error('API did not return an array of complaints:', response.data);
                }
            } catch (error) {
                console.error('Error fetching complaints:', error);
            }
        };

        fetchComplaints();
    }, []);

    const filteredComplaints = activeFilter === 'All'
        ? complaints
        : complaints.filter(c => c.category === activeFilter);

    const filteredHeatmapData = activeFilter === 'All'
        ? heatmapData
        : heatmapData.filter((_, index) => complaints[index]?.category === activeFilter);

    return (
        <div className="flex-col gap-4">
            <h2>Dashboard Overview</h2>

            {/* Map Filter Legend */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <div
                    onClick={() => setActiveFilter('All')}
                    style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 16px', backgroundColor: activeFilter === 'All' ? 'var(--primary-color)' : 'var(--card-bg)', color: activeFilter === 'All' ? 'white' : 'var(--text-color)', border: '1px solid var(--border-color)', borderRadius: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'all 0.2s' }}
                >
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>All</span>
                </div>
                {Object.entries(categoryMeta).map(([category, meta]) => (
                    <div
                        key={category}
                        onClick={() => {
                            setActiveFilter(category);
                            setSelectedComplaint(null); // Clear active popup on filter change
                        }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px', backgroundColor: activeFilter === category ? meta.color : 'var(--card-bg)', color: activeFilter === category ? 'white' : 'var(--text-color)', border: '1px solid var(--border-color)', borderRadius: '20px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)', cursor: 'pointer', transition: 'all 0.2s' }}
                    >
                        <span style={{ fontSize: '16px' }}>{meta.emoji}</span>
                        <span style={{ fontSize: '14px', fontWeight: '500', color: activeFilter === category ? 'white' : 'var(--text-color)' }}>{category}</span>
                    </div>
                ))}
            </div>

            <div className="card-container" style={{ padding: '0.5rem' }}>
                <LoadScript googleMapsApiKey={GOOGLE_MAPS_API_KEY} libraries={['visualization']}>
                    <GoogleMap
                        mapContainerStyle={containerStyle}
                        center={center}
                        zoom={5}
                    >
                        {filteredHeatmapData.length > 0 && (
                            <HeatmapLayer data={filteredHeatmapData} />
                        )}

                        {filteredComplaints.map(complaint => {
                            const iconConfig = window.google ? {
                                url: categoryIcons[complaint.category] || categoryIcons['Other'],
                                scaledSize: new window.google.maps.Size(60, 80),
                                anchor: new window.google.maps.Point(30, 55)
                            } : {
                                url: categoryIcons[complaint.category] || categoryIcons['Other']
                            };
                            return (
                                <Marker
                                    key={complaint._id}
                                    position={{ lat: complaint.location.lat, lng: complaint.location.lng }}
                                    onClick={() => setSelectedComplaint(complaint)}
                                    animation={window.google ? window.google.maps.Animation.DROP : null}
                                    icon={iconConfig}
                                />
                            );
                        })}

                        {selectedComplaint && (
                            <InfoWindow
                                position={{ lat: selectedComplaint.location.lat, lng: selectedComplaint.location.lng }}
                                onCloseClick={() => setSelectedComplaint(null)}
                            >
                                <div style={{ padding: '5px', maxWidth: '200px', color: '#333' }}>
                                    <h4 style={{ margin: '0 0 5px 0', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                        <span style={{ fontSize: '16px' }}>
                                            {(categoryMeta[selectedComplaint.category] || categoryMeta['Other']).emoji}
                                        </span>
                                        {selectedComplaint.category}
                                    </h4>
                                    <p style={{ margin: '0 0 5px 0', fontSize: '12px' }}>{selectedComplaint.description}</p>
                                    <span className={`badge status-${selectedComplaint.status.toLowerCase().replace(' ', '-')}`}>
                                        {selectedComplaint.status}
                                    </span>
                                </div>
                            </InfoWindow>
                        )}
                    </GoogleMap>
                </LoadScript>
            </div>
        </div>
    );
};

export default Dashboard;
