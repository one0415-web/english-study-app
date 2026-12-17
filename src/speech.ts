import * as Speech from 'expo-speech';

export function speakEnglish(text: string) {
  void Speech.stop();
  Speech.speak(text, { language: 'en-US', rate: 0.92 });
}
