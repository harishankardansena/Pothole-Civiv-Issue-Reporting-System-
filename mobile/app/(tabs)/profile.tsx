import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

import { useFocusEffect } from 'expo-router';

export default function Profile() {
    const { user, logout } = useAuth();
    const [complaints, setComplaints] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchUserData = async () => {
        if (!user || !user.id) return;
        try {
            setLoading(true);
            const response = await api.get('/complaints/me');
            setComplaints(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchUserData();
        }, [user])
    );

    const stats = {
        total: complaints.length,
        resolved: complaints.filter(c => c.status === 'Resolved').length,
        pending: complaints.filter(c => c.status !== 'Resolved').length,
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Resolved': return styles.statusResolved;
            case 'In Progress': return styles.statusProgress;
            default: return styles.statusPending;
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header / Profile Info */}
            <View style={styles.header}>
                <View style={styles.avatarContainer}>
                    <View style={styles.rawAvatar}>
                        <Ionicons name="person" size={50} color="#007AFF" />
                    </View>
                </View>
                <Text style={styles.userName}>{user?.name || 'User Name'}</Text>
                <Text style={styles.userEmail}>{user?.email || 'user@email.com'}</Text>
                
                <View style={styles.activeBadge}>
                    <Text style={styles.activeText}>Active User</Text>
                </View>

                <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
                   <Ionicons name="log-out-outline" size={20} color="#666" />
                </TouchableOpacity>
            </View>

            {/* Stats Grid */}
            <View style={styles.statsContainer}>
                <View style={styles.statCard}>
                    <View style={styles.statIconCircle}>
                        <Ionicons name="person" size={20} color="#007AFF" />
                    </View>
                    <Text style={styles.statLabel}>Reports Made</Text>
                    <Text style={styles.statValue}>{stats.total}</Text>
                </View>
                <View style={[styles.statCard, styles.middleCard]}>
                    <View style={styles.statIconCircle}>
                        <Ionicons name="location" size={20} color="#007AFF" />
                    </View>
                    <Text style={styles.statLabel}>Issues Resolved</Text>
                    <Text style={styles.statValue}>{stats.resolved}</Text>
                </View>
                <View style={styles.statCard}>
                    <View style={styles.statIconCircle}>
                        <Ionicons name="chatbubble" size={20} color="#007AFF" />
                    </View>
                    <Text style={styles.statLabel}>Pending Cases</Text>
                    <Text style={styles.statValue}>{stats.pending}</Text>
                </View>
            </View>

            {/* Content Section */}
            <View style={styles.contentSection}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>My Reports</Text>
                    <View style={styles.sectionLine} />
                </View>

                {complaints.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>You haven't reported any issues yet.</Text>
                    </View>
                ) : (
                    complaints.map((item) => (
                        <View key={item._id} style={styles.reportCard}>
                            <Image source={{ uri: item.imageUrl }} style={styles.reportImage} />
                            <View style={styles.reportDetails}>
                                <View style={styles.reportHeader}>
                                    <View style={{ flex: 1 }}>
                                       <Text style={styles.reportTitle} numberOfLines={1}>{item.title || item.category}</Text>
                                    </View>
                                    <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
                                        <Text style={styles.statusText}>{item.status}</Text>
                                    </View>
                                </View>
                                
                                <View style={styles.reportInfo}>
                                    <Ionicons name="checkmark-circle" size={14} color="#007AFF" />
                                    <Text style={styles.infoText}>
                                        Reported • {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                    </Text>
                                </View>
                                
                                {item.status === 'Resolved' && (
                                    <View style={styles.reportInfo}>
                                        <Ionicons name="checkmark-circle" size={14} color="#007AFF" />
                                        <Text style={styles.infoText}>
                                            Fixed • {new Date(item.updatedAt || item.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </Text>
                                    </View>
                                )}
                                {item.status === 'In Progress' && (
                                    <View style={styles.reportInfo}>
                                        <Ionicons name="checkmark-circle" size={14} color="#007AFF" />
                                        <Text style={styles.infoText}>
                                            Verified • {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FE',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        alignItems: 'center',
        paddingVertical: 30,
        backgroundColor: '#fff',
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: '#E8F1FF',
        overflow: 'hidden',
        marginBottom: 15,
        elevation: 10,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    rawAvatar: {
        width: '100%',
        height: '100%',
        backgroundColor: '#F0F7FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatar: {
        width: '100%',
        height: '100%',
    },
    userName: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    userEmail: {
        fontSize: 14,
        color: '#666',
        marginBottom: 15,
    },
    activeBadge: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 20,
        paddingVertical: 6,
        borderRadius: 20,
    },
    activeText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '600',
    },
    logoutBtn: {
        position: 'absolute',
        top: 20,
        right: 20,
        padding: 8,
    },
    statsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 15,
        marginTop: -15,
        zIndex: 10,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    middleCard: {
        marginHorizontal: 10,
        borderLeftWidth: 1,
        borderRightWidth: 1,
        borderColor: '#f0f0f0',
    },
    statIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#E8F1FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    statLabel: {
        fontSize: 11,
        color: '#666',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    contentSection: {
        padding: 20,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginRight: 10,
    },
    sectionLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#E0E0E0',
    },
    reportCard: {
        backgroundColor: '#fff',
        borderRadius: 15,
        flexDirection: 'row',
        marginBottom: 15,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    reportImage: {
        width: 100,
        height: '100%',
        backgroundColor: '#eee',
    },
    reportDetails: {
        flex: 1,
        padding: 12,
    },
    reportHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    reportTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusPending: {
        backgroundColor: '#FFE8E8',
    },
    statusProgress: {
        backgroundColor: '#E8F1FF',
    },
    statusResolved: {
        backgroundColor: '#E8F9E8',
    },
    statusText: {
        fontSize: 11,
        fontWeight: 'bold',
        color: '#444',
    },
    reportInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    infoText: {
        fontSize: 12,
        color: '#666',
        marginLeft: 6,
    },
    emptyContainer: {
        paddingVertical: 30,
        alignItems: 'center',
    },
    emptyText: {
        color: '#999',
        fontSize: 14,
    },
});
