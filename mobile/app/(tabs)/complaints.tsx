import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, RefreshControl, Image, TouchableOpacity, ScrollView } from 'react-native';
import api from '../../services/api';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

export default function Complaints() {
    const [complaints, setComplaints] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filter, setFilter] = useState('1'); // Default 1km
    const [userLocation, setUserLocation] = useState<any>(null);

    const filterOptions = [
        { label: 'Nearby (1km)', value: '1' },
        { label: 'Under 2km', value: '2' },
        { label: 'Under 5km', value: '5' },
        { label: 'Under 10km', value: '10' },
        { label: 'All Issues', value: 'all' },
    ];

    const fetchComplaints = async (currentFilter = filter) => {
        try {
            setLoading(true);
            
            // Get location if not already available
            let loc = userLocation;
            if (!loc) {
                try {
                    let { status } = await Location.requestForegroundPermissionsAsync();
                    if (status === 'granted') {
                        const position = await Location.getCurrentPositionAsync({
                            accuracy: Location.Accuracy.Balanced,
                        });
                        loc = { lat: position.coords.latitude, lng: position.coords.longitude };
                        setUserLocation(loc);
                    }
                } catch (error) {
                    console.error('Location fail', error);
                    let lastKnown = await Location.getLastKnownPositionAsync({});
                    if (lastKnown) {
                        loc = { lat: lastKnown.coords.latitude, lng: lastKnown.coords.longitude };
                        setUserLocation(loc);
                    }
                }
            }

            const response = await api.get('/complaints', {
                params: {
                    lat: loc?.lat,
                    lng: loc?.lng,
                    radius: currentFilter
                }
            });
            setComplaints(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
    }, [filter]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchComplaints();
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Resolved': return '#4CAF50';
            case 'In Progress': return '#007AFF';
            default: return '#FF3B30';
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.imageUrl }} style={styles.cardImage} />
            <View style={styles.cardContent}>
                <View style={styles.headerRow}>
                    <Text style={styles.title} numberOfLines={1}>{item.title || item.category}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '15' }]}>
                        <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
                    </View>
                </View>
                
                <View style={styles.metaRow}>
                    <Ionicons name="location-outline" size={14} color="#666" />
                    <Text style={styles.metaText}>{item.category}</Text>
                    <Text style={styles.dot}>•</Text>
                    <Text style={styles.date}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                </View>

                <Text style={styles.description} numberOfLines={2}>{item.description}</Text>
                
                {item.resolutionProofUrl && (
                    <TouchableOpacity style={styles.proofBtn}>
                        <Ionicons name="image-outline" size={16} color="#4CAF50" />
                        <Text style={styles.proofText}>View Proof of Fix</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
            {/* Filter Bar */}
            <View style={styles.filterContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
                    {filterOptions.map((option) => (
                        <TouchableOpacity
                            key={option.value}
                            style={[
                                styles.filterChip,
                                filter === option.value && styles.activeFilterChip
                            ]}
                            onPress={() => setFilter(option.value)}
                        >
                            <Text style={[
                                styles.filterText,
                                filter === option.value && styles.activeFilterText
                            ]}>
                                {option.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>

            {loading && !refreshing ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Searching for {filter === 'all' ? 'all' : filter + 'km'} issues...</Text>
                </View>
            ) : complaints.length === 0 ? (
                <View style={styles.centerContainer}>
                    <Ionicons name="alert-circle-outline" size={48} color="#999" />
                    <Text style={styles.emptyText}>No issues found in this radius.</Text>
                    <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
                        <Text style={styles.refreshText}>Refresh</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={complaints}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#007AFF" />}
                    contentContainerStyle={{ padding: 15 }}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F2F2F7',
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
    },
    filterContainer: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5EA',
    },
    filterScroll: {
        paddingHorizontal: 15,
        gap: 8,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F2F2F7',
        borderWidth: 1,
        borderColor: '#E5E5EA',
    },
    activeFilterChip: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    filterText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#666',
    },
    activeFilterText: {
        color: '#fff',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 16,
        marginBottom: 16,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    cardImage: {
        width: '100%',
        height: 180,
    },
    cardContent: {
        padding: 16,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1C1C1E',
        flex: 1,
        marginRight: 10,
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8
    },
    statusText: {
        fontWeight: 'bold',
        fontSize: 11,
        textTransform: 'uppercase'
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    metaText: {
        fontSize: 13,
        color: '#666',
        marginLeft: 4,
    },
    dot: {
        fontSize: 13,
        color: '#8E8E93',
        marginHorizontal: 6,
    },
    date: {
        fontSize: 13,
        color: '#8E8E93',
    },
    description: {
        fontSize: 14,
        color: '#3A3A3C',
        lineHeight: 20,
        marginBottom: 12,
    },
    proofBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F2F9F2',
        padding: 8,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    proofText: {
        color: '#4CAF50',
        fontWeight: '600',
        fontSize: 13,
        marginLeft: 6,
    },
    loadingText: {
        marginTop: 12,
        color: '#666',
        fontSize: 14,
    },
    emptyText: {
        marginTop: 12,
        color: '#8E8E93',
        fontSize: 16,
        fontWeight: '600',
    },
    refreshBtn: {
        marginTop: 16,
        paddingHorizontal: 24,
        paddingVertical: 10,
        backgroundColor: '#007AFF',
        borderRadius: 12,
    },
    refreshText: {
        color: '#fff',
        fontWeight: '600',
    }
});
