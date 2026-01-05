import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { db } from '../firebase/firebase';

// Async thunks
export const fetchJournals = createAsyncThunk(
  'journals/fetchJournals',
  async (userId, { rejectWithValue }) => {
    try {
      const journalsQuery = query(
        collection(db, 'Users', userId, 'journals'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(journalsQuery);
      const journals = [];
      
      querySnapshot.forEach((doc) => {
        journals.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      return journals;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const fetchJournalById = createAsyncThunk(
  'journals/fetchJournalById',
  async ({ userId, journalId }, { rejectWithValue }) => {
    try {
      const journalDoc = await getDoc(doc(db, 'Users', userId, 'journals', journalId));
      
      if (journalDoc.exists()) {
        return {
          id: journalDoc.id,
          ...journalDoc.data()
        };
      } else {
        return rejectWithValue('Journal not found');
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createJournal = createAsyncThunk(
  'journals/createJournal',
  async ({ userId, journalData }, { rejectWithValue }) => {
    try {
      const journalWithTimestamp = {
        ...journalData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const docRef = await addDoc(
        collection(db, 'Users', userId, 'journals'),
        journalWithTimestamp
      );
      
      return {
        id: docRef.id,
        ...journalWithTimestamp
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateJournal = createAsyncThunk(
  'journals/updateJournal',
  async ({ userId, journalId, journalData }, { rejectWithValue }) => {
    try {
      const journalWithTimestamp = {
        ...journalData,
        updatedAt: new Date()
      };
      
      await updateDoc(
        doc(db, 'Users', userId, 'journals', journalId),
        journalWithTimestamp
      );
      
      return {
        id: journalId,
        ...journalWithTimestamp
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteJournal = createAsyncThunk(
  'journals/deleteJournal',
  async ({ userId, journalId }, { rejectWithValue }) => {
    try {

      console.log("journal id for deleting",journalId)
      console.log("userid who wants to delete this journal",userId)

      await deleteDoc(doc(db, 'Users', userId, 'journals', journalId));
      return journalId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// ADD THIS MISSING FUNCTION
export const loadJournalsFromStorage = createAsyncThunk(
  'journals/loadFromStorage',
  async (_, { rejectWithValue }) => {
    try {
      // This is a placeholder since journals are stored in Firestore
      // not local storage. Return empty array.
      return [];
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const journalSlice = createSlice({
  name: 'journals',
  initialState: {
    journals: [],
    currentJournal: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    clearCurrentJournal: (state) => {
      state.currentJournal = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Load from storage (placeholder)
      .addCase(loadJournalsFromStorage.fulfilled, (state, action) => {
        state.journals = action.payload;
      })
      // Fetch journals cases
      .addCase(fetchJournals.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJournals.fulfilled, (state, action) => {
        state.loading = false;
        state.journals = action.payload;
      })
      .addCase(fetchJournals.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch journal by ID cases
      .addCase(fetchJournalById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchJournalById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentJournal = action.payload;
      })
      .addCase(fetchJournalById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create journal cases
      .addCase(createJournal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createJournal.fulfilled, (state, action) => {
        state.loading = false;
        state.journals.unshift(action.payload);
      })
      .addCase(createJournal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update journal cases
      .addCase(updateJournal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateJournal.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.journals.findIndex(j => j.id === action.payload.id);
        if (index !== -1) {
          state.journals[index] = action.payload;
        }
        if (state.currentJournal && state.currentJournal.id === action.payload.id) {
          state.currentJournal = action.payload;
        }
      })
      .addCase(updateJournal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Delete journal cases
      .addCase(deleteJournal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteJournal.fulfilled, (state, action) => {
        state.loading = false;
        state.journals = state.journals.filter(j => j.id !== action.payload);
        if (state.currentJournal && state.currentJournal.id === action.payload) {
          state.currentJournal = null;
        }
      })
      .addCase(deleteJournal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearError, clearCurrentJournal } = journalSlice.actions;
export default journalSlice.reducer;