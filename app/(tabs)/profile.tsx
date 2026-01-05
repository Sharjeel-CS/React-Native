// app/(tabs)/profile.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from '../../redux/useSlice';

export default function ProfileScreen() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const { journals } = useSelector((state) => state.journals);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          dispatch(signOut()).then(() => {
            router.replace('/login');
          });
        },
      },
    ]);
  };

  // Calculate statistics
  const totalEntries = journals.length;
  const moodCounts = journals.reduce((acc, journal) => {
    if (journal.mood) {
      acc[journal.mood] = (acc[journal.mood] || 0) + 1;
    }
    return acc;
  }, {});

  const mostCommonMood = Object.keys(moodCounts).length > 0
    ? Object.keys(moodCounts).reduce((a, b) =>
        moodCounts[a] > moodCounts[b] ? a : b
      )
    : null;

  const moodEmojiMap = {
    happy: '😊',
    sad: '😔',
    angry: '😡',
    anxious: '😰',
    calm: '😌',
    thoughtful: '🤔',
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      {/* User Info Card */}
      <View style={styles.card}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase() || 
               user?.email?.charAt(0).toUpperCase() || 
               'U'}
            </Text>
          </View>
        </View>
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        <Text style={styles.userEmail}>{user?.email || ''}</Text>
      </View>

      {/* Statistics Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Journal Statistics</Text>
        
        <View style={styles.statRow}>
          <View style={styles.statItem}>
            <Ionicons name="book-outline" size={24} color="#4F46E5" />
            <Text style={styles.statNumber}>{totalEntries}</Text>
            <Text style={styles.statLabel}>Total Entries</Text>
          </View>

          {mostCommonMood && (
            <View style={styles.statItem}>
              <Text style={styles.statEmoji}>
                {moodEmojiMap[mostCommonMood]}
              </Text>
              <Text style={styles.statNumber}>
                {moodCounts[mostCommonMood]}
              </Text>
              <Text style={styles.statLabel}>Most Common Mood</Text>
            </View>
          )}
        </View>
      </View>

      {/* Mood Breakdown */}
      {Object.keys(moodCounts).length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mood Breakdown</Text>
          {Object.entries(moodCounts).map(([mood, count]) => (
            <View key={mood} style={styles.moodRow}>
              <View style={styles.moodInfo}>
                <Text style={styles.moodEmoji}>{moodEmojiMap[mood]}</Text>
                <Text style={styles.moodName}>
                  {mood.charAt(0).toUpperCase() + mood.slice(1)}
                </Text>
              </View>
              <View style={styles.moodCount}>
                <Text style={styles.moodCountText}>{count}</Text>
                <Text style={styles.moodPercentage}>
                  ({Math.round((count / totalEntries) * 100)}%)
                </Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Actions */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/home')}
        >
          <Ionicons name="home-outline" size={20} color="#4F46E5" />
          <Text style={styles.actionButtonText}>Go to Home</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/createJournal')}
        >
          <Ionicons name="add-circle-outline" size={20} color="#4F46E5" />
          <Text style={styles.actionButtonText}>New Journal Entry</Text>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Logout Button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      {/* <View style={styles.footer}>
        <Text style={styles.footerText}>Journal App v1.0</Text>
        <Text style={styles.footerText}>Made with ❤️</Text>
      </View> */}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    margin: 16,
    marginBottom: 0,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#333',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statEmoji: {
    fontSize: 32,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  moodInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moodEmoji: {
    fontSize: 24,
  },
  moodName: {
    fontSize: 16,
    color: '#333',
  },
  moodCount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  moodCountText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  moodPercentage: {
    fontSize: 14,
    color: '#666',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  actionButtonText: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#EF4444',
    margin: 16,
    padding: 16,
    borderRadius: 8,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    padding: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
});