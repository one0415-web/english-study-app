import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StudyProvider } from '../context/StudyContext';

export default function RootLayout() {
  return (
    <StudyProvider>
      <StatusBar style="dark" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </StudyProvider>
  );
}
