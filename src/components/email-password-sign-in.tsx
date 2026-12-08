import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Colors as COLORS } from '@/constants/colors';
import { supabase } from '@/lib/supabase';

type EmailPasswordSignInProps = {
  expectedRole: 'artisan' | 'customer';
  onSignedIn?: () => void;
};

export default function EmailPasswordSignIn({
  expectedRole,
  onSignedIn,
}: EmailPasswordSignInProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Enter your email and password.');
      return;
    }

    setIsSigningIn(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profileError) {
        setErrorMessage(profileError.message);
        return;
      }

      if (!profile) {
        setErrorMessage('Your account profile is not ready yet. Please try again later.');
        return;
      }

      if (profile.role !== expectedRole) {
        setErrorMessage(
          `This is not a ${expectedRole} account. Sign in through the correct role instead.`
        );
        return;
      }

      setSuccessMessage('Signed in successfully.');
      onSignedIn?.();
    } catch {
      setErrorMessage('Could not reach Supabase. Check your connection and try again.');
    } finally {
      setIsSigningIn(false);
    }
  };

  return (
    <View style={styles.container}>
      <TextInput
        accessibilityLabel="Email address"
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
        onChangeText={setEmail}
        placeholder="Email address"
        placeholderTextColor={COLORS.textSecondary}
        style={styles.input}
        textContentType="emailAddress"
        value={email}
      />
      <TextInput
        accessibilityLabel="Password"
        autoCapitalize="none"
        onChangeText={setPassword}
        onSubmitEditing={handleSignIn}
        placeholder="Password"
        placeholderTextColor={COLORS.textSecondary}
        returnKeyType="done"
        secureTextEntry
        style={styles.input}
        textContentType="password"
        value={password}
      />

      {!!errorMessage && (
        <Text accessibilityRole="alert" style={styles.error}>
          {errorMessage}
        </Text>
      )}
      {!!successMessage && (
        <Text accessibilityRole="text" style={styles.success}>
          {successMessage}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        disabled={isSigningIn}
        onPress={handleSignIn}
        style={({ pressed }) => [
          styles.button,
          pressed && !isSigningIn && styles.buttonPressed,
          isSigningIn && styles.buttonDisabled,
        ]}
      >
        {isSigningIn ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.buttonText}>Sign in with email</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 12,
  },
  input: {
    width: '100%',
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.inputBg,
    color: COLORS.text,
    fontSize: 14,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  buttonPressed: {
    opacity: 0.85,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '600',
  },
  error: {
    color: COLORS.error,
    fontSize: 12,
  },
  success: {
    color: COLORS.success,
    fontSize: 12,
  },
});
