import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  ScrollView,
  Keyboard,
  Platform,
  Pressable,
} from 'react-native';

import useAuthStore from '../../store/authStore';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginScreen({ navigation }) {
  const passwordRef = useRef(null);
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);

  const handleLogin = () => {
    Keyboard.dismiss();
    setErrorMessage(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      setErrorMessage('Please enter both your email address and password.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    // Local academic demo login only (passwords are never stored or verified)
    login({
      name: 'ReelRead User',
      email: trimmedEmail,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
      >
        <Pressable accessible={false} onPress={Keyboard.dismiss}>
          <Text style={styles.logo}>
            Reel<Text style={styles.logoAccent}>Read</Text>
          </Text>
          <Text style={styles.subtitle}>
            Discover, review, and save your favorite movies and books.
          </Text>

          {errorMessage ? (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="you@example.com"
            placeholderTextColor="#777777"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              if (errorMessage) setErrorMessage(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => passwordRef.current?.focus()}
            accessibilityLabel="Email address"
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            ref={passwordRef}
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#777777"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              if (errorMessage) setErrorMessage(null);
            }}
            secureTextEntry
            returnKeyType="done"
            submitBehavior="blurAndSubmit"
            onSubmitEditing={handleLogin}
            accessibilityLabel="Password"
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleLogin}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Login</Text>
          </TouchableOpacity>

          <Text style={styles.footerPrompt}>
            Don&apos;t have an account?
          </Text>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => {
              Keyboard.dismiss();
              navigation.navigate('Register');
            }}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryButtonText}>
              Create an account
            </Text>
          </TouchableOpacity>

          <View style={styles.demoNotice}>
            <Text style={styles.demoNoticeText}>
              Local demo mode: accounts are simulated on this device. No backend is connected and passwords are not stored or verified.
            </Text>
          </View>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#141414',
  },

  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#141414',
  },

  logo: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },

  logoAccent: {
    color: '#E50914',
  },

  subtitle: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },

  errorBox: {
    backgroundColor: '#2E1416',
    borderColor: '#E50914',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    marginBottom: 18,
  },

  errorText: {
    color: '#FF8A8A',
    fontSize: 13,
    lineHeight: 18,
  },

  label: {
    color: '#CCCCCC',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },

  input: {
    backgroundColor: '#242424',
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#333333',
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginBottom: 16,
    fontSize: 15,
  },

  primaryButton: {
    backgroundColor: '#E50914',
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 22,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  footerPrompt: {
    textAlign: 'center',
    color: '#AAAAAA',
    fontSize: 14,
    marginBottom: 10,
  },

  secondaryButton: {
    backgroundColor: '#242424',
    borderColor: '#333333',
    borderWidth: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },

  demoNotice: {
    marginTop: 26,
    backgroundColor: '#1E1E1E',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },

  demoNoticeText: {
    color: '#888888',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
  },
});
