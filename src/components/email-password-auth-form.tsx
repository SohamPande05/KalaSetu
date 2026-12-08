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

type AuthenticatedUser = {
  needsArtisanSetup: boolean;
};

type EmailPasswordAuthFormProps = {
  expectedRole: 'artisan' | 'customer';
  onSignedIn?: (result: AuthenticatedUser) => void;
};

export default function EmailPasswordAuthForm({
  expectedRole,
  onSignedIn,
}: EmailPasswordAuthFormProps) {
  const signUpEnabled = process.env.EXPO_PUBLIC_ENABLE_SIGN_UP === 'true';
  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const finishSignIn = async (userId: string) => {
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      setErrorMessage(profileError.message);
      return;
    }

    if (!profile) {
      setErrorMessage('Your account profile is missing. Apply the profile setup SQL, then try again.');
      return;
    }

    if (profile.role !== expectedRole) {
      setErrorMessage(
        `This is not a ${expectedRole} account. Sign in through the correct role instead.`
      );
      return;
    }

    let needsArtisanSetup = false;
    if (expectedRole === 'artisan') {
      const { data: artisan, error: artisanError } = await supabase
        .from('artisans')
        .select('id')
        .eq('id', userId)
        .maybeSingle();

      if (artisanError) {
        setErrorMessage(artisanError.message);
        return;
      }

      needsArtisanSetup = !artisan;
    }

    setSuccessMessage('Signed in successfully.');
    onSignedIn?.({ needsArtisanSetup });
  };

  const handleSubmit = async () => {
    setErrorMessage('');
    setSuccessMessage('');

    if (!email.trim() || !password) {
      setErrorMessage('Enter your email and password.');
      return;
    }

    const normalizedPhone = phoneNumber.replace(/\D/g, '');
    if (isSignUp && !fullName.trim()) {
      setErrorMessage('Enter your full name.');
      return;
    }
    if (isSignUp && expectedRole === 'artisan' && !/^\d{10}$/.test(normalizedPhone)) {
      setErrorMessage('Enter a valid 10-digit Indian mobile number.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              role: expectedRole,
              full_name: fullName.trim(),
              ...(normalizedPhone ? { phone_number: normalizedPhone } : {}),
            },
          },
        });

        if (error) {
          setErrorMessage(error.message);
          return;
        }

        if (!data.session || !data.user) {
          setIsSignUp(false);
          setPassword('');
          setSuccessMessage(
            'Check your email for a confirmation link, then return here to sign in.'
          );
          return;
        }

        await finishSignIn(data.user.id);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      await finishSignIn(data.user.id);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not reach Supabase. Check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {isSignUp && (
        <TextInput
          accessibilityLabel="Full name"
          autoCapitalize="words"
          onChangeText={setFullName}
          placeholder="Full name"
          placeholderTextColor={COLORS.textSecondary}
          style={styles.input}
          textContentType="name"
          value={fullName}
        />
      )}
      {isSignUp && expectedRole === 'artisan' && (
        <TextInput
          accessibilityLabel="10-digit Indian mobile number"
          keyboardType="phone-pad"
          maxLength={10}
          onChangeText={(value) => setPhoneNumber(value.replace(/\D/g, '').slice(0, 10))}
          placeholder="Mobile number (10 digits)"
          placeholderTextColor={COLORS.textSecondary}
          style={styles.input}
          textContentType="telephoneNumber"
          value={phoneNumber}
        />
      )}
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
        onSubmitEditing={handleSubmit}
        placeholder="Password"
        placeholderTextColor={COLORS.textSecondary}
        returnKeyType="done"
        secureTextEntry
        style={styles.input}
        textContentType={isSignUp ? 'newPassword' : 'password'}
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
        disabled={isSubmitting}
        onPress={handleSubmit}
        style={({ pressed }) => [
          styles.button,
          pressed && !isSubmitting && styles.buttonPressed,
          isSubmitting && styles.buttonDisabled,
        ]}
      >
        {isSubmitting ? (
          <ActivityIndicator color={COLORS.white} />
        ) : (
          <Text style={styles.buttonText}>
            {isSignUp ? 'Create account with email' : 'Sign in with email'}
          </Text>
        )}
      </Pressable>

      {(signUpEnabled || isSignUp) && (
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => {
            setIsSignUp(!isSignUp);
            setErrorMessage('');
            setSuccessMessage('');
          }}
          style={styles.modeToggle}
        >
          <Text style={styles.modeText}>
            {isSignUp ? 'Already have an account? ' : 'New to KalaSetu? '}
            <Text style={styles.modeLink}>{isSignUp ? 'Sign in' : 'Create account'}</Text>
          </Text>
        </Pressable>
      )}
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
  modeToggle: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  modeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  modeLink: {
    color: COLORS.primary,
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
