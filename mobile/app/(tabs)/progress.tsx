import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, FlatList, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import api from '../../services/api';

const { width } = Dimensions.get('window');

interface StatCardProps {
    icon: any;
    label: string;
    value: string | number;
    trend?: string;
    color: string;
    bgColor: string;
}

const StatCard = ({ icon, label, value, trend, color, bgColor }: StatCardProps) => (
    <View style={styles.statCard}>
        <View style={[styles.statIconContainer, { backgroundColor: bgColor }]}>
            <Ionicons name={icon} size={24} color={color} />
        </View>
        <View style={styles.statInfo}>
            <Text style={styles.statValue}>{value}</Text>
            <Text style={styles.statLabel}>{label}</Text>
            {trend && (
                <View style={styles.trendBadge}>
                    <Text style={[styles.trendText, { color: color }]}>{trend}</Text>
                </View>
            )}
        </View>
    </View>
);

interface CategoryCardProps {
    icon: any;
    name: string;
    total: number;
    resolved: number;
    color: string;
    percentage: number;
}

const CategoryCard = ({ icon, name, total, resolved, color, percentage }: CategoryCardProps) => (
    <View style={styles.categoryCard}>
        <View style={styles.categoryHeader}>
            <Ionicons name={icon} size={30} color={color} />
            <Text style={styles.categoryName} numberOfLines={1}>{name}</Text>
        </View>
        <View style={styles.categoryStats}>
            <View>
                <Text style={styles.catTotal}>{total}</Text>
                <Text style={styles.catStatLabel}>Total</Text>
            </View>
            <View>
                <Text style={[styles.catResolved, { color: color }]}>{resolved}</Text>
                <Text style={styles.catStatLabel}>Fixed</Text>
            </View>
        </View>
        <View style={styles.progressBarContainer}>
            <View style={[styles.progressBar, { width: `${percentage}%`, backgroundColor: color }]} />
        </View>
        <Text style={styles.percentageText}>{percentage}%</Text>
    </View>
);

export default function Progress() {
    const router = useRouter();
    const [complaints, setComplaints] = React.useState<any[]>([]);
    const [loading, setLoading] = React.useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await api.get('/complaints');
            setComplaints(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            fetchData();
        }, [])
    );

    const getStatsByCategory = (catName: string) => {
        const catComplaints = complaints.filter(c => c.category === catName);
        const resolved = catComplaints.filter(c => c.status === 'Resolved').length;
        const total = catComplaints.length;
        const percentage = total > 0 ? Math.round((resolved / total) * 100) : 0;
        return { total, resolved, percentage };
    };

    const overallStats = {
        total: complaints.length,
        resolved: complaints.filter(c => c.status === 'Resolved').length,
        pending: complaints.filter(c => c.status !== 'Resolved').length,
        areas: new Set(complaints.map(c => c.location.lat + ',' + c.location.lng)).size,
    };

    const categories = [
        { id: '1', name: 'Pothole', icon: 'construct-outline', color: '#007AFF' },
        { id: '2', name: 'Streetlight', icon: 'sunny-outline', color: '#FF9500' },
        { id: '3', name: 'Drainage', icon: 'water-outline', color: '#30B0C7' },
        { id: '4', name: 'Garbage', icon: 'trash-outline', color: '#34C759' },
        { id: '5', name: 'Other', icon: 'cube-outline', color: '#8E8E93' },
    ].map(cat => ({ ...cat, ...getStatsByCategory(cat.name) }));

    if (loading && complaints.length === 0) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Our Work & Achievements</Text>
                <Text style={styles.headerSubtitle}>Making roads & city infrastructure better together</Text>
            </View>

            {/* Top Stats */}
            <View style={styles.statsGrid}>
                <StatCard 
                    icon="document-text" 
                    label="Total Issues" 
                    value={overallStats.total} 
                    trend="↑ This Month" 
                    color="#007AFF" 
                    bgColor="#E8F1FF" 
                />
                <StatCard 
                    icon="checkmark-circle" 
                    label="Resolved" 
                    value={overallStats.resolved} 
                    trend={`${Math.round((overallStats.resolved / (overallStats.total || 1)) * 100)}%`} 
                    color="#34C759" 
                    bgColor="#E8F9E8" 
                />
                <StatCard 
                    icon="time" 
                    label="Pending" 
                    value={overallStats.pending} 
                    trend={`${Math.round((overallStats.pending / (overallStats.total || 1)) * 100)}%`} 
                    color="#FF9500" 
                    bgColor="#FFF4E5" 
                />
                <StatCard 
                    icon="location" 
                    label="Active Locations" 
                    value={overallStats.areas} 
                    trend="In View" 
                    color="#5856D6" 
                    bgColor="#EEEEFF" 
                />
            </View>

            {/* Issue Categories */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Performance by Category</Text>
                <TouchableOpacity><Text style={styles.viewAll}>Filter Stats →</Text></TouchableOpacity>
            </View>
            <FlatList
                data={categories}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.categoriesList}
                renderItem={({ item }) => (
                    <CategoryCard {...item} />
                )}
            />
            {/* Achievements */}
            <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Our Achievements</Text>
                <View style={styles.achievementsGrid}>
                    <View style={styles.achievementCard}>
                        <Ionicons name="trophy" size={30} color="#FFD700" />
                        <Text style={styles.achievementValue}>{(overallStats.resolved + 100).toLocaleString()}+</Text>
                        <Text style={styles.achievementLabel}>Issues Fixed</Text>
                    </View>
                    <View style={styles.achievementCard}>
                        <Ionicons name="flash" size={30} color="#FFCC00" />
                        <Text style={styles.achievementValue}>24 hrs</Text>
                        <Text style={styles.achievementLabel}>Fastest Resolution</Text>
                    </View>
                    <View style={styles.achievementCard}>
                        <Ionicons name="map" size={30} color="#FF3B30" />
                        <Text style={styles.achievementValue}>{overallStats.areas}</Text>
                        <Text style={styles.achievementLabel}>Locations Covered</Text>
                    </View>
                </View>
            </View>

            {/* Submit Button FAB-like */}
            <TouchableOpacity 
                style={styles.bigReportButton}
                onPress={() => router.push('/(tabs)/report')}
            >
                <Ionicons name="add-circle" size={24} color="#fff" />
                <Text style={styles.bigReportButtonText}>Report a New Issue</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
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
        padding: 20,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    headerSubtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    statsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        padding: 10,
        justifyContent: 'space-between',
    },
    statCard: {
        width: (width - 40) / 2,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        marginBottom: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
    },
    statIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 10,
    },
    statInfo: {},
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    statLabel: {
        fontSize: 12,
        color: '#666',
        marginTop: 2,
    },
    trendBadge: {
        marginTop: 4,
        backgroundColor: 'transparent',
    },
    trendText: {
        fontSize: 11,
        fontWeight: 'bold',
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginTop: 20,
        marginBottom: 15,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    viewAll: {
        fontSize: 14,
        color: '#007AFF',
        fontWeight: '600',
    },
    categoriesList: {
        paddingHorizontal: 15,
        paddingBottom: 10,
    },
    categoryCard: {
        width: 140,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        marginHorizontal: 5,
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.1,
        shadowRadius: 6,
    },
    categoryHeader: {
        alignItems: 'center',
        marginBottom: 12,
    },
    categoryName: {
        fontSize: 14,
        fontWeight: 'bold',
        marginTop: 6,
        color: '#333',
    },
    categoryStats: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    catTotal: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#1a1a1a',
    },
    catResolved: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    catStatLabel: {
        fontSize: 10,
        color: '#888',
    },
    progressBarContainer: {
        height: 6,
        backgroundColor: '#F0f0f0',
        borderRadius: 3,
        overflow: 'hidden',
        marginBottom: 5,
    },
    progressBar: {
        height: '100%',
        borderRadius: 3,
    },
    percentageText: {
        fontSize: 10,
        fontWeight: 'bold',
        textAlign: 'right',
        color: '#333',
    },
    sectionContainer: {
        padding: 20,
    },
    cardContainer: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 15,
        marginTop: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    areaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15,
    },
    areaInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '40%',
    },
    areaName: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333',
        marginLeft: 8,
    },
    areaProgressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '55%',
    },
    areaProgressBarBg: {
        flex: 1,
        height: 10,
        backgroundColor: '#F0f0f0',
        borderRadius: 5,
        marginRight: 10,
        overflow: 'hidden',
    },
    areaProgressBar: {
        height: '100%',
        borderRadius: 5,
    },
    areaPercentage: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#1a1a1a',
        width: 35,
    },
    achievementsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
    achievementCard: {
        flex: 1,
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 12,
        marginHorizontal: 4,
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    achievementValue: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 8,
        color: '#1a1a1a',
    },
    achievementLabel: {
        fontSize: 10,
        color: '#666',
        textAlign: 'center',
        marginTop: 2,
    },
    bigReportButton: {
        backgroundColor: '#007AFF',
        marginHorizontal: 20,
        marginTop: 20,
        padding: 18,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 8,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    bigReportButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginLeft: 10,
    }
});
