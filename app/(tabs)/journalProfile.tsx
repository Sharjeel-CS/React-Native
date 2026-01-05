// app/(tabs)/journalProfile.tsx
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJournalById, deleteJournal } from '../../redux/journalSlice';

const MOOD_EMOJI_MAP = {
  happy: '😊',
  sad: '😔',
  angry: '😡',
  anxious: '😰',
  calm: '😌',
  thoughtful: '🤔',
};

const MOOD_LABEL_MAP = {
  happy: 'Happy',
  sad: 'Sad',
  angry: 'Angry',
  anxious: 'Anxious',
  calm: 'Calm',
  thoughtful: 'Thoughtful',
};

export default function JournalProfileScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const params = useLocalSearchParams();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.user);
  const { currentJournal } = useSelector((state) => state.journals);

  useEffect(() => {
    if (params.id && user?.uid) {
      setIsLoading(true);
      dispatch(fetchJournalById({ userId: user.uid, journalId: params.id }))
        .unwrap()
        .then(() => {
          setIsLoading(false);
        })
        .catch((error) => {
          Alert.alert('Error', 'Failed to load journal');
          setIsLoading(false);
          router.back();
        });
    }
  }, [params.id, user?.uid, dispatch]);

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = typeof timestamp === 'string' ? new Date(timestamp) : 
                 timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = typeof timestamp === 'string' ? new Date(timestamp) : 
                 timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleEdit = () => {
    router.push(`/(tabs)/editJournal?id=${params.id}`);
  };

//   const handleDelete = () => {
//     Alert.alert(
//       'Delete Journal',
//       `Are you sure you want to delete "${currentJournal?.title}"?`,
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Delete',
//           style: 'destructive',
//           onPress: () => {
//             dispatch(deleteJournal({ userId: user.uid, journalId: params.id }))
//               .unwrap()
//               .then(() => {
//                 Alert.alert('Success', 'Journal deleted successfully!');
//                 router.push('/(tabs)/home');
//               })
//               .catch((error) => {
//                 Alert.alert('Error', 'Failed to delete journal');
//               });
//           },
//         },
//       ]
//     );
//   };

const handleDelete = () => {
  const journalTitle = currentJournal?.title || 'this journal';
  
  // Use appropriate confirmation dialog based on platform
  if (typeof window !== 'undefined') {
    // Web environment
    if (window.confirm(`Are you sure you want to delete "${journalTitle}"?`)) {
      console.log('Delete confirmed, dispatching...');
      dispatch(deleteJournal({ userId: user.uid, journalId: params.id }))
        .unwrap()
        .then(() => {
          alert('Journal deleted successfully!');
          router.push('/(tabs)/home');
        })
        .catch((error) => {
          console.error('DELETE ERROR:', error);
          alert('Failed to delete journal');
        });
    } else {
      console.log('Delete cancelled');
    }
  } else {
    // Native environment
    Alert.alert(
      'Delete Journal',
      `Are you sure you want to delete "${journalTitle}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            console.log('Delete confirmed, dispatching...');
            dispatch(deleteJournal({ userId: user.uid, journalId: params.id }))
              .unwrap()
              .then(() => {
                Alert.alert('Success', 'Journal deleted successfully!');
                router.push('/(tabs)/home');
              })
              .catch((error) => {
                console.error('DELETE ERROR:', error);
                Alert.alert('Error', 'Failed to delete journal');
              });
          },
        },
      ]
    );
  }
};

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading journal...</Text>
      </View>
    );
  }

  if (!currentJournal) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
        <Text style={styles.errorText}>Journal not found</Text>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.push('/(tabs)/home')}
        >
          <Text style={styles.backButtonText}>Go Back to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Journal Entry</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Mood Section */}
        {currentJournal.mood && (
          <View style={styles.moodSection}>
            <Text style={styles.moodEmoji}>
              {MOOD_EMOJI_MAP[currentJournal.mood]}
            </Text>
            <Text style={styles.moodLabel}>
              Feeling {MOOD_LABEL_MAP[currentJournal.mood]}
            </Text>
          </View>
        )}

        {/* Title */}
        <Text style={styles.title}>{currentJournal.title}</Text>

        {/* Date and Time */}
        <View style={styles.dateContainer}>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={16} color="#666" />
            <Text style={styles.dateText}>
              {formatDate(currentJournal.createdAt)}
            </Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="time-outline" size={16} color="#666" />
            <Text style={styles.dateText}>
              {formatTime(currentJournal.createdAt)}
            </Text>
          </View>
        </View>

        {/* Tags */}
        {currentJournal.tags && currentJournal.tags.length > 0 && (
          <View style={styles.tagsSection}>
            <Text style={styles.sectionLabel}>Tags</Text>
            <View style={styles.tagsContainer}>
              {currentJournal.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Ionicons name="pricetag" size={12} color="#4F46E5" />
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Content */}
        <View style={styles.contentSection}>
          <Text style={styles.sectionLabel}>Entry</Text>
          <View style={styles.contentBox}>
            <Text style={styles.contentText}>{currentJournal.content}</Text>
          </View>
        </View>

        {/* Last Updated */}
        {currentJournal.updatedAt && 
         currentJournal.updatedAt !== currentJournal.createdAt && (
          <View style={styles.updatedSection}>
            <Ionicons name="pencil-outline" size={14} color="#999" />
            <Text style={styles.updatedText}>
              Last updated: {formatDate(currentJournal.updatedAt)} at{' '}
              {formatTime(currentJournal.updatedAt)}
            </Text>
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={styles.deleteButtonLarge}
          onPress={handleDelete}
        >
          <Ionicons name="trash-outline" size={20} color="#fff" />
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.editButtonLarge} onPress={handleEdit}>
          <Ionicons name="pencil-outline" size={20} color="#fff" />
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
      </View>

      {/* Go Back Button */}
      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => router.push('/(tabs)/home')}
      >
        <Ionicons name="home-outline" size={20} color="#4F46E5" />
        <Text style={styles.homeButtonText}>Go Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 32,
  },
  errorText: {
    marginTop: 16,
    fontSize: 18,
    color: '#666',
    textAlign: 'center',
  },
  backButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#4F46E5',
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  moodSection: {
    alignItems: 'center',
    marginBottom: 24,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  moodEmoji: {
    fontSize: 64,
    marginBottom: 8,
  },
  moodLabel: {
    fontSize: 18,
    color: '#666',
    fontWeight: '500',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    lineHeight: 36,
  },
  dateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 14,
    color: '#666',
  },
  tagsSection: {
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  tagText: {
    fontSize: 14,
    color: '#4F46E5',
    fontWeight: '500',
  },
  contentSection: {
    marginBottom: 24,
  },
  contentBox: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  contentText: {
    fontSize: 16,
    color: '#333',
    lineHeight: 24,
  },
  updatedSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  updatedText: {
    fontSize: 12,
    color: '#999',
    fontStyle: 'italic',
  },
  actionContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  deleteButtonLarge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EF4444',
    padding: 16,
    borderRadius: 12,
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  editButtonLarge: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#4F46E5',
    padding: 16,
    borderRadius: 12,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  homeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    margin: 16,
    marginTop: 0,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#4F46E5',
  },
  homeButtonText: {
    color: '#4F46E5',
    fontSize: 16,
    fontWeight: '600',
  },
});