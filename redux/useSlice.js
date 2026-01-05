// redux/useSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, db } from '../firebase/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Save user to AsyncStorage
const saveUserToStorage = async (user) => {
  try {
    if (user) {
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } else {
      await AsyncStorage.removeItem('user');
    }
  } catch (error) {
    console.error('Error saving user to storage:', error);
  }
};

// Load user from AsyncStorage
export const loadUserFromStorage = createAsyncThunk(
  'user/loadFromStorage',
  async (_, { rejectWithValue }) => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      if (userJson) {
        return JSON.parse(userJson);
      }
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Login user
export const loginUser = createAsyncThunk(
  'user/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Fetch user data from Firestore
      const userDoc = await getDoc(doc(db, "Users", user.uid));
      
      let userData;
      if (userDoc.exists()) {
        userData = {
          uid: user.uid,
          email: user.email,
          ...userDoc.data()
        };
      } else {
        userData = {
          uid: user.uid,
          email: user.email,
          name: user.displayName
        };
      }
      
      // Save to AsyncStorage
      await saveUserToStorage(userData);
      return userData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Register user
export const registerUser = createAsyncThunk(
  'user/register',
  async ({ email, password, displayName }, { rejectWithValue }) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Create user document in Firestore
      const userData = {
        email: user.email,
        name: displayName,
        createdAt: new Date()
      };
      
      await setDoc(doc(db, "Users", user.uid), userData);
      
      const fullUserData = {
        uid: user.uid,
        ...userData
      };
      
      // Save to AsyncStorage
      await saveUserToStorage(fullUserData);
      return fullUserData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Sign out
export const signOut = createAsyncThunk(
  'user/signOut',
  async (_, { rejectWithValue }) => {
    try {
      console.log('Signing out from Firebase...');    
      await firebaseSignOut(auth);
      console.log('Removing user from AsyncStorage...');  
      await AsyncStorage.removeItem('user');
       console.log('Sign out successful');
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Fetch current user from Firebase
export const fetchCurrentUser = createAsyncThunk(
  'user/fetchCurrentUser',
  async (_, { rejectWithValue }) => {
    try {
      const user = auth.currentUser;
      
      if (!user) {
        return rejectWithValue("No authenticated user found");
      }

      const userDoc = await getDoc(doc(db, "Users", user.uid));
      
      if (!userDoc.exists()) {
        return rejectWithValue("No user data found in Firestore");
      }

      const userData = {
        uid: user.uid,
        email: user.email,
        ...userDoc.data()
      };
      
      // Save to AsyncStorage
      await saveUserToStorage(userData);
      return userData;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState: {
    user: null,
    loading: false,
    error: null,
    isInitialized: false,
  },
  reducers: {
    clearError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isInitialized = true;
    },
    setInitialized: (state) => {
      state.isInitialized = true;
    },
  },
  extraReducers: (builder) => {
    builder
      // Load from storage
      .addCase(loadUserFromStorage.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isInitialized = true;
      })
      // Login cases
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register cases
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch current user
      .addCase(fetchCurrentUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isInitialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isInitialized = true;
      })      
      // Sign out cases
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.isInitialized = true;
      });
  },
});

export const { clearError, setUser, setInitialized } = userSlice.actions;
export default userSlice.reducer;