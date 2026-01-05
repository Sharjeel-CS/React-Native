import { configureStore } from '@reduxjs/toolkit';
import userReducer from './useSlice';
import journalReducer from './journalSlice'

export const store = configureStore({
  reducer: {
    user: userReducer,
    journals:journalReducer
  },
});