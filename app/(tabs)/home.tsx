// app/(tabs)/home.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJournals, deleteJournal } from '../../redux/journalSlice';
import { signOut } from '../../redux/useSlice';

const MOOD_EMOJI_MAP = {
  happy: '😊',
  sad: '😔',
  angry: '😡',
  anxious: '😰',
  calm: '😌',
  thoughtful: '🤔',
};

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState('all');
  const [selectedTag, setSelectedTag] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  const router = useRouter();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.user);
  const { journals, loading } = useSelector((state) => state.journals);

  // Fetch journals when component loads
  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchJournals(user.uid));
    }
  }, [user, dispatch]);

  // Get all unique tags from journals
  const allTags = [...new Set(journals.flatMap(journal => journal.tags || []))];

  // Filter journals based on search and filters
  const filteredJournals = journals.filter(journal => {
    const matchesSearch = 
      journal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      journal.content.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesMood = selectedMood === 'all' || journal.mood === selectedMood;
    
    const matchesTag = 
      selectedTag === 'all' || 
      (journal.tags && journal.tags.includes(selectedTag));

    return matchesSearch && matchesMood && matchesTag;
  });

  // const handleDelete = (journalId, journalTitle) => {
  //   console.log('DELETE CLICKED - Journal ID:', journalId);
  //   console.log('User ID:', user?.uid);
    
  //   Alert.alert(
  //     'Delete Journal',
  //     `Are you sure you want to delete "${journalTitle}"?`,
  //     [
  //       { 
  //         text: 'Cancel', 
  //         style: 'cancel',
  //         onPress: () => console.log('Delete cancelled')
  //       },
  //       {
  //         text: 'Delete',
  //         style: 'destructive',
  //         onPress: async () => {
  //           console.log('>>> YOU CLICKED DELETE IN ALERT <<<');
  //           console.log('Delete confirmed, dispatching...');
  //           try {
  //             const result = await dispatch(deleteJournal({ 
  //               userId: user.uid, 
  //               journalId 
  //             })).unwrap();
              
  //             console.log('Delete successful:', result);
  //             Alert.alert('Success', 'Journal deleted successfully!');
  //           } catch (error) {
  //             console.error('DELETE ERROR:', error);
  //             Alert.alert('Error', `Failed to delete journal: ${error}`);
  //           }
  //         },
  //       },
  //     ]
  //   );
  // };


const handleDelete = (journalId, journalTitle) => {
  console.log('DELETE CLICKED - Journal ID:', journalId);
  console.log('User ID:', user?.uid);
  
  // Add this debug log to see if we reach this point
  console.log('About to show alert dialog');
  
  // Try using a more compatible approach for the alert
  if (window.confirm(`Are you sure you want to delete "${journalTitle}"?`)) {
    console.log('>>> YOU CLICKED DELETE IN ALERT <<<');
    console.log('Delete confirmed, dispatching...');
    dispatch(deleteJournal({ 
      userId: user.uid, 
      journalId 
    }))
    .unwrap()
    .then((result) => {
      console.log('Delete successful:', result);
      alert('Journal deleted successfully!');
    })
    .catch((error) => {
      console.error('DELETE ERROR:', error);
      alert(`Failed to delete journal: ${error}`);
    });
  } else {
    console.log('Delete cancelled');
  }
};  
  // const handleLogout = () => {
  //   Alert.alert(
  //     'Logout',
  //     'Are you sure you want to logout?',
  //     [
  //       { text: 'Cancel', style: 'cancel' },
  //       {
  //         text: 'Logout',
  //         onPress: () => {
  //           dispatch(signOut()).then(() => {
  //             router.replace('/login');
  //           });
  //         },
  //       },
  //     ]
  //   );
  // };


const handleLogout = () => {
  // Use appropriate confirmation dialog based on platform
  if (typeof window !== 'undefined') {
    // Web environment
    if (window.confirm('Are you sure you want to logout?')) {
      console.log('Logout confirmed, dispatching...');
      dispatch(signOut())
        .then(() => {
          console.log('Logout successful');
          router.replace('/login');
        })
        .catch((error) => {
          console.error('LOGOUT ERROR:', error);
          alert('Failed to logout');
        });
    } else {
      console.log('Logout cancelled');
    }
  } else {
    // Native environment
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          onPress: () => {
            console.log('Logout confirmed, dispatching...');
            dispatch(signOut()).then(() => {
              console.log('Logout successful');
              router.replace('/login');
            });
          },
        },
      ]
    );
  }
};
  
  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  const renderJournalCard = ({ item }) => (
    <View style={styles.card}>
      {/* Touchable area for the card content (Title, Body) */}
      <TouchableOpacity
        onPress={() => {
          console.log('Card clicked:', item.id);
          router.push(`/journalProfile?id=${item.id}`);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            {item.mood && (
              <Text style={styles.moodEmoji}>
                {MOOD_EMOJI_MAP[item.mood] || '📝'}
              </Text>
            )}
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title}
            </Text>
          </View>
          <Text style={styles.cardDate}>{formatDate(item.createdAt)}</Text>
        </View>

        <Text style={styles.cardContent} numberOfLines={2}>
          {item.content}
        </Text>

        {item.tags && item.tags.length > 0 && (
          <View style={styles.tagsContainer}>
            {item.tags.slice(0, 3).map((tag, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
            {item.tags.length > 3 && (
              <Text style={styles.moreTagsText}>+{item.tags.length - 3}</Text>
            )}
          </View>
        )}
      </TouchableOpacity>

      {/* Action Buttons (Edit / Delete) - Outside the main touchable to avoid triggering navigation */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => {
            console.log('Edit clicked:', item.id);
            router.push(`/editJournal?id=${item.id}`);
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="pencil" size={18} color="#4F46E5" />
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => {
            console.log('Delete button pressed for:', item.id, item.title);
            handleDelete(item.id, item.title);
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="trash" size={18} color="#EF4444" />
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && journals.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Loading your journals...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Journal</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search journals..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity onPress={() => setShowFilters(!showFilters)}>
          <Ionicons 
            name={showFilters ? "filter" : "filter-outline"} 
            size={24} 
            color="#4F46E5" 
          />
        </TouchableOpacity>
      </View>

      {/* Filters */}
      {showFilters && (
        <View style={styles.filtersContainer}>
          {/* Mood Filter */}
          <View style={styles.filterSection}>
            <Text style={styles.filterLabel}>Mood:</Text>
            <View style={styles.filterOptions}>
              <TouchableOpacity
                style={[styles.filterChip, selectedMood === 'all' && styles.filterChipActive]}
                onPress={() => setSelectedMood('all')}
              >
                <Text style={[styles.filterChipText, selectedMood === 'all' && styles.filterChipTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              {Object.keys(MOOD_EMOJI_MAP).map(mood => (
                <TouchableOpacity
                  key={mood}
                  style={[styles.filterChip, selectedMood === mood && styles.filterChipActive]}
                  onPress={() => setSelectedMood(mood)}
                >
                  <Text style={styles.filterChipText}>
                    {MOOD_EMOJI_MAP[mood]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Tag Filter */}
          {allTags.length > 0 && (
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Tags:</Text>
              <View style={styles.filterOptions}>
                <TouchableOpacity
                  style={[styles.filterChip, selectedTag === 'all' && styles.filterChipActive]}
                  onPress={() => setSelectedTag('all')}
                >
                  <Text style={[styles.filterChipText, selectedTag === 'all' && styles.filterChipTextActive]}>
                    All
                  </Text>
                </TouchableOpacity>
                {allTags.map(tag => (
                  <TouchableOpacity
                    key={tag}
                    style={[styles.filterChip, selectedTag === tag && styles.filterChipActive]}
                    onPress={() => setSelectedTag(tag)}
                  >
                    <Text style={[styles.filterChipText, selectedTag === tag && styles.filterChipTextActive]}>
                      {tag}
                </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
      )}

      {/* Results Count */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {filteredJournals.length} {filteredJournals.length === 1 ? 'entry' : 'entries'}
        </Text>
      </View>

      {/* Journal List */}
      {filteredJournals.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="book-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>
            {journals.length === 0 
              ? 'No journals yet. Start writing!' 
              : 'No journals match your filters.'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredJournals}
          renderItem={renderJournalCard}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Add Button */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/createJournal')}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centerContainer: {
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  logoutButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 45,
    fontSize: 16,
  },
  filtersContainer: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterSection: {
    marginBottom: 12,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  filterChipActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#4F46E5',
  },
  filterChipText: {
    fontSize: 14,
    color: '#333',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  resultsContainer: {
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  resultsText: {
    fontSize: 14,
    color: '#666',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  moodEmoji: {
    fontSize: 24,
    marginRight: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  cardDate: {
    fontSize: 12,
    color: '#666',
  },
  cardContent: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    color: '#4F46E5',
  },
  moreTagsText: {
    fontSize: 12,
    color: '#666',
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    marginTop: 8,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
    backgroundColor: '#E0E7FF',
    borderRadius: 8,
  },
  editButtonText: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
  },
  deleteButtonText: {
    color: '#EF4444',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4F46E5',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});