import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, ScrollView, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import api from '../../services/api';

export default function ReportIssue() {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('Pothole');
    const [image, setImage] = useState(null);
    const [location, setLocation] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const [locationStatus, setLocationStatus] = useState('Fetching location...');

    const getLocation = async () => {
        try {
            setLocationStatus('Fetching location...');
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setLocationStatus('Permission Denied');
                Alert.alert('Permission Denied', 'Permission to access location was denied');
                return;
            }

            // Check if service is enabled
            let enabled = await Location.hasServicesEnabledAsync();
            if (!enabled) {
                setLocationStatus('GPS Disabled');
                Alert.alert('GPS Disabled', 'Please enable location services for accurate reporting.');
                return;
            }

            // Using balanced accuracy for faster result if high accuracy fails
            let loc = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            });
            setLocation(loc.coords);
            setLocationStatus('Captured');
        } catch (error) {
            console.error(error);
            setLocationStatus('Failed');

            // Fallback to last known position
            try {
                let lastKnown = await Location.getLastKnownPositionAsync({});
                if (lastKnown) {
                    setLocation(lastKnown.coords);
                    setLocationStatus('Using Last Known');
                }
            } catch (e) {
                console.error('Last known fail', e);
            }
        }
    };

    useEffect(() => {
        getLocation();
    }, []);

    const pickImage = async () => {
        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: 'images',
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleSubmit = async () => {
        if (!title || !category || !image || !location) {
            Alert.alert('Error', 'Please fill all fields and capture an image/location');
            return;
        }

        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('category', category);
            formData.append('lat', String(location.latitude));
            formData.append('lng', String(location.longitude));

            const filename = image.split('/').pop();
            const match = /\.(\w+)$/.exec(filename);
            const type = match ? `image/${match[1]}` : `image`;

            formData.append('image', { uri: image, name: filename, type });

            await api.post('/complaints', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            Alert.alert('Success', 'Complaint submitted successfully');
            router.replace('/(tabs)');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to submit complaint');
        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.header}>Report an Issue</Text>

            <TouchableOpacity style={styles.imageButton} onPress={pickImage}>
                {image ? (
                    <Image source={{ uri: image }} style={styles.image} />
                ) : (
                    <Text style={styles.imageButtonText}>Take Photo</Text>
                )}
            </TouchableOpacity>

            <Text style={styles.label}>Title</Text>
            <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
                placeholder="Brief title (e.g. Deep Pothole)"
            />

            <Text style={styles.label}>Category</Text>
            <View style={styles.categoryContainer}>
                {['Pothole', 'Streetlight', 'Drainage', 'Garbage'].map((cat) => (
                    <TouchableOpacity
                        key={cat}
                        style={[styles.categoryButton, category === cat && styles.categoryButtonActive]}
                        onPress={() => setCategory(cat)}
                    >
                        <Text style={[styles.categoryText, category === cat && styles.categoryTextActive]}>{cat}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <Text style={styles.label}>Location Info</Text>
            <View style={styles.locationRow}>
                <Ionicons name="location" size={20} color={location ? '#28a745' : '#dc3545'} />
                <Text style={[styles.locationStatus, { color: location ? '#28a745' : '#dc3545' }]}>
                    {locationStatus} {location ? `(${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)})` : ''}
                </Text>
                <TouchableOpacity onPress={getLocation} style={styles.retryButton}>
                    <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.label}>Description</Text>
            <TextInput
                style={[styles.input, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Detailed description..."
                multiline
                numberOfLines={4}
            />

            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <Text style={styles.submitButtonText}>Submit Complaint</Text>
                )}
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 20,
        paddingBottom: 40,
    },
    header: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    imageButton: {
        width: '100%',
        height: 200,
        backgroundColor: '#eee',
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    imageButtonText: {
        fontSize: 18,
        color: '#666',
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
        marginTop: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 10,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 10,
    },
    categoryButton: {
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#007AFF',
        marginRight: 10,
        marginBottom: 10,
    },
    categoryButtonActive: {
        backgroundColor: '#007AFF',
    },
    categoryText: {
        color: '#007AFF',
    },
    categoryTextActive: {
        color: '#fff',
    },
    submitButton: {
        backgroundColor: '#28a745',
        padding: 15,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 30,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#eee',
    },
    locationStatus: {
        fontSize: 14,
        marginHorizontal: 10,
        flex: 1,
    },
    retryButton: {
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: '#007AFF',
        borderRadius: 4,
    },
    retryText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
});
