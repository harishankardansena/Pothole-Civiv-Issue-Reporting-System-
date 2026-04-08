import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Heatmap } from 'react-native-maps';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function Home() {
    const [location, setLocation] = useState<any>(null);
    const [complaints, setComplaints] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const { user } = useAuth(); // Assuming auth context is available now

    useEffect(() => {
        (async () => {
            try {
                let { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    console.log('Permission to access location was denied');
                    return;
                }

                let location = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.Balanced,
                });
                setLocation({
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                });
            } catch (error) {
                console.error('Location fail', error);
                // Fallback
                let lastKnown = await Location.getLastKnownPositionAsync({});
                if (lastKnown) {
                  setLocation({
                    latitude: lastKnown.coords.latitude,
                    longitude: lastKnown.coords.longitude,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                  });
                }
            }
        })();

        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const response = await api.get('/complaints');
            // Filter out resolved complaints so they don't appear on the map
            const activeComplaints = response.data.filter((c: any) => c.status !== 'Resolved');
            setComplaints(activeComplaints);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const heatmapPoints = complaints.map(c => ({
        latitude: c.location.lat,
        longitude: c.location.lng,
        weight: 1
    }));

    if (!location && loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        )
    }

    return (
        <View style={styles.container}>
            <MapView
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                initialRegion={location}
                showsUserLocation
                showsMyLocationButton
            >
                {complaints.map((complaint) => (
                    <Marker
                        key={complaint._id}
                        coordinate={{
                            latitude: complaint.location.lat,
                            longitude: complaint.location.lng,
                        }}
                        title={complaint.category}
                        description={complaint.description}
                        pinColor={complaint.status === 'Resolved' ? 'green' : 'red'}
                    />
                ))}

                {heatmapPoints.length > 0 && (
                    <Heatmap
                        points={heatmapPoints}
                        radius={40}
                        opacity={0.7}
                        gradient={{
                            colors: ['purple', 'red', 'orange', 'white'],
                            startPoints: [0.01, 0.25, 0.5, 1],
                            colorMapSize: 256
                        }}
                    />
                )}
            </MapView>

            <TouchableOpacity
                style={styles.fab}
                onPress={() => router.push('/(tabs)/report')}
            >
                <Text style={styles.fabText}>+</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    map: {
        width: Dimensions.get('window').width,
        height: Dimensions.get('window').height,
    },
    fab: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        backgroundColor: '#007AFF',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    fabText: {
        color: '#fff',
        fontSize: 30,
        marginTop: -5,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    }
});
