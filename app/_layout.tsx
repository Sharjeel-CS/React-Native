// app/_layout.tsx
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Provider } from 'react-redux';
import { store } from '../redux/store';
import { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { setUser, loadUserFromStorage, fetchCurrentUser } from '../redux/useSlice';
import { loadJournalsFromStorage } from '../redux/journalSlice';
import { auth } from '@/firebase/firebase';
import { View, ActivityIndicator, StyleSheet } from 'react-native';

export const unstable_settings = {
  initialRouteName: 'login',
};

function RootLayoutContent() {
  const colorScheme = useColorScheme();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load user from AsyncStorage first (for fast initial load)
    store.dispatch(loadUserFromStorage()).then((result) => {
      const savedUser = result.payload;
      if (savedUser?.uid) {
        // Load journals from storage
        store.dispatch(loadJournalsFromStorage(savedUser.uid));
      }
    });

    // Then listen to Firebase auth state
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Fetch fresh user data from Firestore
          await store.dispatch(fetchCurrentUser()).unwrap();
          // Refresh journals
          const state = store.getState();
          if (state.user.user?.uid) {
            store.dispatch(loadJournalsFromStorage(state.user.user.uid));
          }
        } catch (error) {
          console.error('Error fetching user:', error);
          store.dispatch(setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName,
          }));
        }
      } else {
        store.dispatch(setUser(null));
      }
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  const user = store.getState().user.user;

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        {user ? (
          // User is logged in - show tabs
          <>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ href: null }} />
            <Stack.Screen name="register" options={{ href: null }} />
          </>
        ) : (
          // User is logged out - show auth screens
          <>
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="register" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ href: null }} />
          </>
        )}
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <RootLayoutContent />
    </Provider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});