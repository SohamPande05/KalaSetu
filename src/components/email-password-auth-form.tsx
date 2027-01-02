import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Colors as COLORS } from '@/constants/colors';
import {
  type AuthMode,
  type FieldName,
  getAuthError,
  readAuthParams,
  validateAuthForm,
} from '@/lib/auth-helpers';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_SIGN_IN_ROLE_KEY = 'kalasetu.google-sign-in-role';
const EMAIL_RETRY_DELAY = 60;

type AuthAction = 'email' | 'google' | 'confirm' | 'resend' | 'reset' | 'update-password';
type InputHandle = React.ComponentRef<typeof TextInput>;

function AuthField({ label, error, trailing, inputRef, style, ...props }: TextInputProps & {
  label: string;
  error?: string;
  trailing?: React.ReactNode;
  inputRef: React.Ref<InputHandle>;
}) {
  const errorId = `auth-${label.toLowerCase().replaceAll(' ', '-')}-error`;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputRow, !!error && styles.inputRowError]}>
        <TextInput
          {...props}
          ref={inputRef}
          accessibilityLabel={label}
          accessibilityHint={Platform.OS === 'web' ? undefined : error}
          aria-describedby={error ? errorId : undefined}
          style={[styles.input, style]}
        />
        {trailing}
      </View>
      {error && (
        <Text nativeID={errorId} accessibilityLiveRegion="polite" style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
}

type AuthenticatedUser = {
  needsArtisanSetup: boolean;
};

type EmailPasswordAuthFormProps = {
  expectedRole: 'artisan' | 'customer';
  onSignedIn: (result: AuthenticatedUser) => void;
};

function getAuthReturnUrl(role: EmailPasswordAuthFormProps['expectedRole']) {
  const path = role === 'artisan' ? '/artisan-login' : '/customer-login';
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}${path}`;
  }
  return Linking.createURL(path);
}

export default function EmailPasswordAuthForm({
  expectedRole,
  onSignedIn,
}: EmailPasswordAuthFormProps) {
  const signUpEnabled = process.env.EXPO_PUBLIC_ENABLE_SIGN_UP === 'true';
  const [authMode, setAuthMode] = useState<AuthMode>('sign-in');
  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [action, setAction] = useState<AuthAction | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [confirmationEmail, setConfirmationEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [resendAfter, setResendAfter] = useState(0);
  const [resendWait, setResendWait] = useState(0);
  const incomingUrl = Linking.useLinkingURL();
  const usedEmailLink = useRef<string | null>(null);
  const recoveryPendingRef = useRef(false);
  const nameInput = useRef<InputHandle>(null);
  const phoneInput = useRef<InputHandle>(null);
  const emailInput = useRef<InputHandle>(null);
  const passwordInput = useRef<InputHandle>(null);
  const confirmPasswordInput = useRef<InputHandle>(null);
  const isSubmitting = action !== null;
  const isSignUp = authMode === 'sign-up';

  useEffect(() => {
    if (!resendAfter) return;
    const update = () => {
      const remaining = Math.max(0, Math.ceil((resendAfter - Date.now()) / 1000));
      setResendWait(remaining);
      if (!remaining) clearInterval(timer);
    };
    const timer = setInterval(update, 1000);
    update();
    return () => clearInterval(timer);
  }, [resendAfter]);

  useEffect(() => {
    if (!confirmationEmail) return;
    const timer = setTimeout(() => setPassword(''), 15 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [confirmationEmail]);

  const finishSignIn = useCallback(
    async (userId: string, allowInitialArtisanClaim = false) => {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        setErrorMessage('We couldn’t load your account. Please try again.');
        return;
      }

      if (!profile) {
        setErrorMessage('Your account profile is unavailable. Contact KalaSetu support for help.');
        return;
      }

      let role = profile.role;
      if (expectedRole === 'artisan' && role === 'customer' && allowInitialArtisanClaim) {
        const { error: claimError } = await supabase.rpc('claim_initial_artisan_role');
        if (claimError) {
          if (claimError.code === '42501') {
            await supabase.auth.signOut({ scope: 'local' });
            setErrorMessage(
              'This Google account is already set up as a customer. Sign in as a customer or use another Google account.'
            );
          } else {
            setErrorMessage('We couldn’t set up your artisan account. Please try again.');
          }
          return;
        }
        role = 'artisan';
      }

      if (role !== expectedRole) {
        await supabase.auth.signOut({ scope: 'local' });
        setErrorMessage(
          `This account uses a different role. Use the ${expectedRole === 'artisan' ? 'customer' : 'artisan'} sign-in screen or choose another account.`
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
          setErrorMessage('We couldn’t load your artisan profile. Please try again.');
          return;
        }

        needsArtisanSetup = !artisan;
      }

      setPassword('');
      setConfirmPassword('');
      setConfirmationEmail('');
      onSignedIn({ needsArtisanSetup });
    },
    [expectedRole, onSignedIn]
  );

  const enterRecoveryMode = useCallback(() => {
    recoveryPendingRef.current = true;
    setConfirmationEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setFieldErrors({});
    setErrorMessage('');
    setSuccessMessage('Enter a new password for your account.');
    setAuthMode('set-new-password');
  }, []);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }
    const url = new URL(window.location.href);
    const requestedRole = window.sessionStorage.getItem(GOOGLE_SIGN_IN_ROLE_KEY);
    const readParam = readAuthParams(url);
    const linkType = readParam('type');
    if (linkType === 'recovery') {
      recoveryPendingRef.current = true;
    }

    if (readParam('error') || readParam('error_code')) {
      window.sessionStorage.removeItem(GOOGLE_SIGN_IN_ROLE_KEY);
      setErrorMessage(
        readParam('error_code') === 'otp_expired'
          ? 'This link has expired or was already used. Request a new email and try again.'
          : 'We couldn’t complete sign-in from this link. Please try again.'
      );
      return;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY') {
        enterRecoveryMode();
      }
    });

    // getSession waits for Supabase to process the browser redirect before querying the profile.
    void supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!active) return;
        window.sessionStorage.removeItem(GOOGLE_SIGN_IN_ROLE_KEY);
        if (error) {
          setErrorMessage(getAuthError(error.code, error.status, error.message));
          return;
        }
        if (recoveryPendingRef.current && data.session?.user) {
          enterRecoveryMode();
          return;
        }
        if (data.session?.user) {
          const { user } = data.session;
          await finishSignIn(
            user.id,
            requestedRole === expectedRole && user.app_metadata.provider === 'google'
          );
        }
      })
      .catch(() => {
        if (active) setErrorMessage('Could not complete sign-in. Please try again.');
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [enterRecoveryMode, expectedRole, finishSignIn]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !confirmationEmail || action === 'confirm') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const user = session?.user;
      if (event !== 'SIGNED_IN' || user?.email?.toLowerCase() !== confirmationEmail.toLowerCase()) return;
      clearTimeout(timer);
      // Leave the auth callback before querying Supabase again.
      timer = setTimeout(() => {
        void finishSignIn(user.id).catch(() =>
          setErrorMessage('We couldn’t open your account. Please try again.')
        );
      }, 0);
    });
    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
    };
  }, [action, confirmationEmail, finishSignIn]);

  useEffect(() => {
    if (Platform.OS === 'web' || !incomingUrl || usedEmailLink.current === incomingUrl) return;
    let url: URL;
    try {
      url = new URL(incomingUrl);
    } catch {
      return;
    }
    const expected = new URL(getAuthReturnUrl(expectedRole));
    if (url.protocol !== expected.protocol || url.host !== expected.host || url.pathname !== expected.pathname) return;

    const readParam = readAuthParams(url);
    const linkType = readParam('type');
    const errorCode = readParam('error_code');
    if (linkType !== 'signup' && linkType !== 'recovery' && errorCode !== 'otp_expired') return;

    usedEmailLink.current = incomingUrl;
    Linking.clearInitialURL();

    if (errorCode === 'otp_expired' || readParam('error')) {
      setErrorMessage('This link has expired or was already used. Request a new email and try again.');
      return;
    }

    const code = readParam('code');
    const accessToken = readParam('access_token');
    const refreshToken = readParam('refresh_token');

    if (!code && (!accessToken || !refreshToken)) {
      setErrorMessage('This link has expired or was already used. Request a new email and try again.');
      return;
    }

    setAction('confirm');
    setErrorMessage('');

    const establishSession = code
      ? supabase.auth.exchangeCodeForSession(code)
      : supabase.auth.setSession({
          access_token: accessToken as string,
          refresh_token: refreshToken as string,
        });

    void establishSession
      .then(async ({ data, error }) => {
        if (error || !data.user) {
          setErrorMessage('We couldn’t verify this email link. Try signing in or request a new link.');
          return;
        }
        if (linkType === 'recovery') {
          enterRecoveryMode();
          return;
        }
        await finishSignIn(data.user.id);
      })
      .catch(() => setErrorMessage('We couldn’t complete verification. Check your connection and try again.'))
      .finally(() => setAction(null));
  }, [enterRecoveryMode, expectedRole, finishSignIn, incomingUrl]);

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessMessage('');
    setFieldErrors({});
    setAction('google');

    try {
      const redirectTo = getAuthReturnUrl(expectedRole);

      if (Platform.OS === 'web') {
        window.sessionStorage.setItem(GOOGLE_SIGN_IN_ROLE_KEY, expectedRole);
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo },
        });
        if (error) {
          window.sessionStorage.removeItem(GOOGLE_SIGN_IN_ROLE_KEY);
          setErrorMessage(getAuthError(error.code, error.status, error.message));
        }
        return;
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });

      if (error || !data?.url) {
        setErrorMessage('Could not start Google sign-in. Please try again.');
        return;
      }

      const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success' || !result.url) {
        if (result.type !== 'cancel') {
          setSuccessMessage('Google sign-in closed before it finished. You can try again.');
        }
        return;
      }

      const parsedUrl = new URL(result.url);
      const readParam = readAuthParams(parsedUrl);
      if (readParam('error') || readParam('error_code')) {
        setErrorMessage('Google sign-in couldn’t be completed. Try again or use your email.');
        return;
      }

      const code = parsedUrl.searchParams.get('code');
      if (code) {
        const { data: sessionData, error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError || !sessionData.user) {
          setErrorMessage('Google sign-in couldn’t be completed. Please try again.');
          return;
        }
        await finishSignIn(sessionData.user.id, true);
        return;
      }

      const accessToken = readParam('access_token');
      const refreshToken = readParam('refresh_token');
      if (accessToken && refreshToken) {
        const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (sessionError || !sessionData.user) {
          setErrorMessage('Google sign-in couldn’t be completed. Please try again.');
          return;
        }
        await finishSignIn(sessionData.user.id, true);
        return;
      }
      setErrorMessage('Google sign-in returned without a session. Please try again.');
    } catch {
      if (Platform.OS === 'web') window.sessionStorage.removeItem(GOOGLE_SIGN_IN_ROLE_KEY);
      setErrorMessage('Could not complete Google sign-in. Check your connection and try again.');
    } finally {
      setAction(null);
    }
  };

  const resendConfirmation = async () => {
    if (isSubmitting || Date.now() < resendAfter) return;
    setErrorMessage('');
    setSuccessMessage('');
    setAction('resend');
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: confirmationEmail,
        options: { emailRedirectTo: getAuthReturnUrl(expectedRole) },
      });
      if (error) {
        if (error.status === 429) setResendAfter(Date.now() + EMAIL_RETRY_DELAY * 1000);
        setErrorMessage(getAuthError(error.code, error.status, error.message));
        return;
      }
      setResendAfter(Date.now() + EMAIL_RETRY_DELAY * 1000);
      setSuccessMessage('If your account still needs confirmation, a new link will arrive shortly. Check spam too.');
    } catch {
      setErrorMessage('Could not request a new confirmation email. Please try again.');
    } finally {
      setAction(null);
    }
  };

  async function signInWithPassword(address: string) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: address, password });
    if (!error) {
      await finishSignIn(data.user.id);
      return;
    }
    if (error.code === 'email_not_confirmed') setConfirmationEmail(address);
    if (error.code === 'invalid_credentials') {
      setConfirmationEmail('');
      setAuthMode('sign-in');
    }
    setErrorMessage(getAuthError(error.code, error.status, error.message));
  }

  async function continueAfterConfirmation() {
    if (isSubmitting) return;
    setErrorMessage('');
    setSuccessMessage('');
    if (!password) {
      setConfirmationEmail('');
      setAuthMode('sign-in');
      setSuccessMessage('Sign in to continue with your account.');
      return;
    }
    setAction('confirm');
    try {
      await signInWithPassword(confirmationEmail);
    } catch {
      setErrorMessage('Could not sign in. Check your connection and try again.');
    } finally {
      setAction(null);
    }
  }

  function switchMode(nextMode: AuthMode) {
    recoveryPendingRef.current = false;
    setAuthMode(nextMode);
    setConfirmationEmail('');
    setPassword('');
    setConfirmPassword('');
    setShowPassword(false);
    setErrorMessage('');
    setSuccessMessage('');
    setFieldErrors({});
  }

  const handlePasswordResetRequest = async () => {
    if (isSubmitting) return;
    setErrorMessage('');
    setSuccessMessage('');
    const address = email.trim();
    const errors = validateAuthForm({
      mode: 'forgot-password',
      expectedRole,
      fullName,
      phoneNumber,
      email: address,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setErrorMessage('Check your email address and try again.');
      emailInput.current?.focus();
      return;
    }
    if (Date.now() < resendAfter) {
      setErrorMessage(`Please wait ${resendWait}s before requesting another reset email.`);
      return;
    }

    setAction('reset');
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(address, {
        redirectTo: getAuthReturnUrl(expectedRole),
      });
      if (error) {
        if (error.status === 429) setResendAfter(Date.now() + EMAIL_RETRY_DELAY * 1000);
        setErrorMessage(getAuthError(error.code, error.status, error.message));
        return;
      }
      setResendAfter(Date.now() + EMAIL_RETRY_DELAY * 1000);
      setSuccessMessage(
        `If an account exists for ${address}, a password reset link has been sent. Check your inbox and spam folder.`
      );
    } catch {
      setErrorMessage('Could not send the reset link. Check your connection and try again.');
    } finally {
      setAction(null);
    }
  };

  const handleUpdatePassword = async () => {
    if (isSubmitting) return;
    setErrorMessage('');
    setSuccessMessage('');
    const errors = validateAuthForm({
      mode: 'set-new-password',
      expectedRole,
      fullName,
      phoneNumber,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setErrorMessage('Check the highlighted fields and try again.');
      const firstInvalid = errors.password ? passwordInput : confirmPasswordInput;
      firstInvalid.current?.focus();
      return;
    }

    setAction('update-password');
    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErrorMessage(getAuthError(error.code, error.status, error.message));
        return;
      }
      recoveryPendingRef.current = false;
      if (data.user) {
        await finishSignIn(data.user.id);
        return;
      }
      switchMode('sign-in');
      setSuccessMessage('Password updated. Sign in with your new password.');
    } catch {
      setErrorMessage('Could not update your password. Please try again.');
    } finally {
      setAction(null);
    }
  };

  const handleSubmit = async () => {
    if (authMode === 'forgot-password') {
      await handlePasswordResetRequest();
      return;
    }
    if (authMode === 'set-new-password') {
      await handleUpdatePassword();
      return;
    }
    if (isSubmitting) return;
    setErrorMessage('');
    setSuccessMessage('');
    const address = email.trim();
    const normalizedPhone = phoneNumber.replace(/\D/g, '');
    const errors = validateAuthForm({
      mode: authMode,
      expectedRole,
      fullName,
      phoneNumber,
      email: address,
      password,
      confirmPassword,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length) {
      setErrorMessage('Check the highlighted fields and try again.');
      const firstInvalidInput = errors.name
        ? nameInput
        : errors.phone
          ? phoneInput
          : errors.email
            ? emailInput
            : passwordInput;
      firstInvalidInput.current?.focus();
      return;
    }

    setAction('email');
    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: address,
          password,
          options: {
            emailRedirectTo: getAuthReturnUrl(expectedRole),
            data: {
              role: expectedRole,
              full_name: fullName.trim(),
              ...(normalizedPhone ? { phone_number: normalizedPhone } : {}),
            },
          },
        });

        if (error) {
          const message = getAuthError(error.code, error.status, error.message);
          if (error.code === 'weak_password') {
            setFieldErrors({ password: message });
            setErrorMessage('Check the highlighted field and try again.');
            passwordInput.current?.focus();
          } else {
            setErrorMessage(message);
          }
          return;
        }

        // Supabase returns an empty identities array when signing up with an already-confirmed email.
        if (Array.isArray(data.user?.identities) && data.user.identities.length === 0) {
          setAuthMode('sign-in');
          setShowPassword(false);
          setErrorMessage(
            'An account with this email already exists. Sign in with your password, Google, or use Forgot password.'
          );
          return;
        }

        if (!data.session || !data.user) {
          setAuthMode('sign-in');
          setShowPassword(false);
          setConfirmationEmail(address);
          setResendAfter(Date.now() + EMAIL_RETRY_DELAY * 1000);
          return;
        }

        await finishSignIn(data.user.id);
        return;
      }

      await signInWithPassword(address);
    } catch {
      setErrorMessage('We couldn’t reach KalaSetu. Check your connection and try again.');
    } finally {
      setAction(null);
    }
  };

  const notice = errorMessage ? (
    <View style={[styles.notice, styles.errorNotice]} accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <MaterialCommunityIcons name="alert-circle-outline" size={20} color={COLORS.error} />
      <Text style={styles.errorText}>{errorMessage}</Text>
    </View>
  ) : successMessage ? (
    <View style={[styles.notice, styles.successNotice]} role="status" accessibilityLiveRegion="polite">
      <MaterialCommunityIcons name="check-circle-outline" size={20} color={COLORS.success} />
      <Text style={styles.successText}>{successMessage}</Text>
    </View>
  ) : null;

  function clearFieldError(field: FieldName) {
    setFieldErrors((errors) => (errors[field] ? { ...errors, [field]: undefined } : errors));
  }

  if (confirmationEmail || action === 'confirm') {
    return (
      <View style={styles.container}>
        <View style={styles.mailIcon}>
          <MaterialCommunityIcons name="email-check-outline" size={28} color={COLORS.sage} />
        </View>
        <Text accessibilityRole="header" style={styles.heading}>
          {confirmationEmail ? 'Check your email' : 'Confirming your email'}
        </Text>
        {confirmationEmail ? (
          <Text style={styles.description}>
            Open the confirmation link sent to <Text style={styles.strong}>{confirmationEmail}</Text>.
            If you open it on another device, select Continue below afterward.
          </Text>
        ) : null}
        {notice}
        {action === 'confirm' && !confirmationEmail ? (
          <ActivityIndicator accessibilityLabel="Confirming your email" color={COLORS.primary} />
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ disabled: isSubmitting, busy: action === 'confirm' }}
              disabled={isSubmitting}
              onPress={continueAfterConfirmation}
              style={({ pressed }) => [styles.button, pressed && styles.pressed, isSubmitting && styles.disabled]}
            >
              {action === 'confirm' && <ActivityIndicator size="small" color={COLORS.white} />}
              <Text style={styles.buttonText}>
                {action === 'confirm' ? 'Checking confirmation…' : 'Continue after confirming'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting || resendWait > 0}
              onPress={resendConfirmation}
              style={[styles.textButton, resendWait > 0 && styles.disabled]}
            >
              <Text style={styles.link}>
                {action === 'resend'
                  ? 'Requesting a new link…'
                  : resendWait > 0
                    ? `Resend available in ${resendWait}s`
                    : 'Resend confirmation email'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={isSubmitting}
              onPress={() => switchMode('sign-in')}
              style={styles.textButton}
            >
              <Text style={styles.link}>Back to sign in</Text>
            </Pressable>
          </>
        )}
      </View>
    );
  }

  if (authMode === 'forgot-password') {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.heading}>Reset your password</Text>
        <Text style={styles.description}>
          Enter the email linked to your account and we’ll send you a reset link.
        </Text>
        {notice}
        <AuthField
          label="Email address"
          inputRef={emailInput}
          autoCapitalize="none"
          autoCorrect={false}
          error={fieldErrors.email}
          keyboardType="email-address"
          autoComplete="email"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            clearFieldError('email');
          }}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSubmitting || resendWait > 0, busy: action === 'reset' }}
          disabled={isSubmitting || resendWait > 0}
          onPress={handleSubmit}
          style={({ pressed }) => [
            styles.button,
            pressed && styles.pressed,
            (isSubmitting || resendWait > 0) && styles.disabled,
          ]}
        >
          {action === 'reset' && <ActivityIndicator size="small" color={COLORS.white} />}
          <Text style={styles.buttonText}>
            {action === 'reset'
              ? 'Sending reset link…'
              : resendWait > 0
                ? `Resend available in ${resendWait}s`
                : 'Send reset link'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => switchMode('sign-in')}
          style={styles.textButton}
        >
          <Text style={styles.link}>Back to sign in</Text>
        </Pressable>
      </View>
    );
  }

  if (authMode === 'set-new-password') {
    return (
      <View style={styles.container}>
        <Text accessibilityRole="header" style={styles.heading}>Set a new password</Text>
        <Text style={styles.description}>
          Choose a new password (at least 6 characters) to finish recovering your account.
        </Text>
        {notice}
        <AuthField
          label="New password"
          inputRef={passwordInput}
          autoCapitalize="none"
          autoCorrect={false}
          error={fieldErrors.password}
          onChangeText={(value) => {
            setPassword(value);
            clearFieldError('password');
          }}
          returnKeyType="next"
          secureTextEntry={!showPassword}
          autoComplete="new-password"
          value={password}
          trailing={(
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
              onPress={() => setShowPassword(!showPassword)}
              style={styles.passwordToggle}
            >
              <MaterialCommunityIcons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={22}
                color={COLORS.textSecondary}
              />
            </Pressable>
          )}
        />
        <AuthField
          label="Confirm new password"
          inputRef={confirmPasswordInput}
          autoCapitalize="none"
          autoCorrect={false}
          error={fieldErrors.confirmPassword}
          onChangeText={(value) => {
            setConfirmPassword(value);
            clearFieldError('confirmPassword');
          }}
          onSubmitEditing={handleSubmit}
          returnKeyType="done"
          secureTextEntry={!showPassword}
          autoComplete="new-password"
          value={confirmPassword}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: isSubmitting, busy: action === 'update-password' }}
          disabled={isSubmitting}
          onPress={handleSubmit}
          style={({ pressed }) => [styles.button, pressed && styles.pressed, isSubmitting && styles.disabled]}
        >
          {action === 'update-password' && <ActivityIndicator size="small" color={COLORS.white} />}
          <Text style={styles.buttonText}>
            {action === 'update-password' ? 'Updating password…' : 'Update password'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => switchMode('sign-in')}
          style={styles.textButton}
        >
          <Text style={styles.link}>Cancel and sign in</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.heading}>
        {isSignUp ? 'Create your account' : 'Sign in'}
      </Text>
      {notice}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting, busy: action === 'google' }}
        disabled={isSubmitting}
        onPress={handleGoogleSignIn}
        style={({ pressed }) => [styles.googleButton, pressed && styles.pressed, isSubmitting && styles.disabled]}
      >
        {action === 'google' ? (
          <ActivityIndicator size="small" color={COLORS.primary} />
        ) : (
          <MaterialCommunityIcons name="google" size={19} color={COLORS.text} />
        )}
        <Text style={styles.googleText}>
          {action === 'google' ? 'Opening Google…' : 'Continue with Google'}
        </Text>
      </Pressable>
      <View style={styles.dividerRow} accessible={false}>
        <View style={styles.dividerLine} />
        <Text style={styles.description}>or use email</Text>
        <View style={styles.dividerLine} />
      </View>

      {isSignUp && (
        <AuthField
          label="Full name"
          inputRef={nameInput}
          autoCapitalize="words"
          error={fieldErrors.name}
          value={fullName}
          autoComplete="name"
          onChangeText={(value) => {
            setFullName(value);
            clearFieldError('name');
          }}
        />
      )}
      {isSignUp && expectedRole === 'artisan' && (
        <AuthField
          label="Mobile number"
          inputRef={phoneInput}
          error={fieldErrors.phone}
          keyboardType="phone-pad"
          maxLength={10}
          placeholder="10-digit Indian number"
          autoComplete="tel-national"
          value={phoneNumber}
          onChangeText={(value) => {
            setPhoneNumber(value.replace(/\D/g, '').slice(0, 10));
            clearFieldError('phone');
          }}
        />
      )}
      <AuthField
        label="Email address"
        inputRef={emailInput}
        autoCapitalize="none"
        autoCorrect={false}
        error={fieldErrors.email}
        keyboardType="email-address"
        autoComplete="email"
        value={email}
        onChangeText={(value) => {
          setEmail(value);
          clearFieldError('email');
        }}
      />
      <AuthField
        label="Password"
        inputRef={passwordInput}
        autoCapitalize="none"
        autoCorrect={false}
        error={fieldErrors.password}
        onChangeText={(value) => {
          setPassword(value);
          clearFieldError('password');
        }}
        onSubmitEditing={handleSubmit}
        returnKeyType="done"
        secureTextEntry={!showPassword}
        autoComplete={isSignUp ? 'new-password' : 'current-password'}
        value={password}
        trailing={(
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            onPress={() => setShowPassword(!showPassword)}
            style={styles.passwordToggle}
          >
            <MaterialCommunityIcons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={COLORS.textSecondary}
            />
          </Pressable>
        )}
      />

      {!isSignUp && (
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => switchMode('forgot-password')}
          style={styles.forgotRow}
        >
          <Text style={styles.link}>Forgot password?</Text>
        </Pressable>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting, busy: action === 'email' }}
        disabled={isSubmitting}
        onPress={handleSubmit}
        style={({ pressed }) => [styles.button, pressed && styles.pressed, isSubmitting && styles.disabled]}
      >
        {action === 'email' && <ActivityIndicator size="small" color={COLORS.white} />}
        <Text style={styles.buttonText}>
          {isSignUp
            ? action === 'email'
              ? 'Creating account…'
              : 'Create account'
            : action === 'email'
              ? 'Signing in…'
              : 'Sign in with email'}
        </Text>
      </Pressable>
      {(signUpEnabled || isSignUp) && (
        <Pressable
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={() => switchMode(isSignUp ? 'sign-in' : 'sign-up')}
          style={styles.textButton}
        >
          <Text style={styles.description}>
            {isSignUp ? 'Already have an account? ' : 'New to KalaSetu? '}
            <Text style={styles.link}>{isSignUp ? 'Sign in' : 'Create an account'}</Text>
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', gap: 14 },
  heading: { color: COLORS.text, fontSize: 23, fontWeight: '700' },
  description: { color: COLORS.textSecondary, fontSize: 14, lineHeight: 20 },
  strong: { color: COLORS.text, fontWeight: '700' },
  label: { color: COLORS.text, fontSize: 14, fontWeight: '600' },
  field: { gap: 6 },
  inputRow: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, backgroundColor: COLORS.inputBg,
  },
  inputRowError: { borderColor: COLORS.error },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 13, paddingVertical: 10, color: COLORS.text, fontSize: 16 },
  passwordToggle: { width: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  forgotRow: { alignSelf: 'flex-end', paddingVertical: 2 },
  button: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12, backgroundColor: COLORS.primary,
  },
  buttonText: { color: COLORS.white, fontSize: 15, fontWeight: '700', textAlign: 'center' },
  pressed: { opacity: 0.8 },
  disabled: { opacity: 0.65 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  dividerLine: { flex: 1, height: 1, backgroundColor: COLORS.borderLight },
  googleButton: {
    minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 9, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12,
  },
  googleText: { color: COLORS.text, fontSize: 15, fontWeight: '600' },
  textButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  link: { color: COLORS.primary, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  mailIcon: {
    width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.sageSoft,
  },
  notice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 10 },
  errorNotice: { backgroundColor: COLORS.errorSoft },
  successNotice: { backgroundColor: COLORS.sageSoft },
  errorText: { flexShrink: 1, color: COLORS.error, fontSize: 13, lineHeight: 19 },
  successText: { flexShrink: 1, color: COLORS.success, fontSize: 13, lineHeight: 19 },
});
