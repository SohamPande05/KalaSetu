export type AuthMode = 'sign-in' | 'sign-up' | 'forgot-password' | 'set-new-password';
export type FieldName = 'name' | 'phone' | 'email' | 'password' | 'confirmPassword';

export function getAuthError(code?: string, status?: number, rawMessage?: string): string {
  const lowerMsg = rawMessage?.toLowerCase() ?? '';

  if (
    lowerMsg.includes('phone_number') ||
    lowerMsg.includes('23505') ||
    (lowerMsg.includes('duplicate') && lowerMsg.includes('phone'))
  ) {
    return 'This mobile number is already linked to another account. Use a different number or sign in.';
  }

  if (lowerMsg.includes('10 digits')) {
    return 'Enter a valid 10-digit Indian mobile number.';
  }

  switch (code) {
    case 'invalid_credentials':
      return 'The email or password is incorrect. Check both and try again.';
    case 'email_not_confirmed':
      return 'Your email is still awaiting confirmation. Open the link in your inbox and try again.';
    case 'user_already_exists':
    case 'email_exists':
      return 'An account with this email already exists. Sign in or use Forgot password.';
    case 'email_address_invalid':
    case 'validation_failed':
      return 'Check the email address and try again.';
    case 'weak_password':
      return 'Choose a stronger password (at least 6 characters) and try again.';
    case 'same_password':
      return 'Choose a new password that is different from your previous password.';
    case 'otp_expired':
    case 'expired_token':
      return 'This link has expired or was already used. Request a new one and try again.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many attempts. Wait a moment and try again.';
    default:
      return status && status >= 500
        ? 'We couldn’t complete your request right now. Please try again in a moment.'
        : 'Something went wrong. Check your connection and try again.';
  }
}

export function readAuthParams(url: URL) {
  const fragment = new URLSearchParams(url.hash.slice(1));
  return (name: string) => fragment.get(name) ?? url.searchParams.get(name);
}

export function validateAuthForm(params: {
  mode: AuthMode;
  expectedRole: 'artisan' | 'customer';
  fullName: string;
  phoneNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Partial<Record<FieldName, string>> {
  const errors: Partial<Record<FieldName, string>> = {};
  const address = params.email.trim();
  const normalizedPhone = params.phoneNumber.replace(/\D/g, '');

  if (params.mode === 'sign-up') {
    if (!params.fullName.trim()) {
      errors.name = 'Enter your full name.';
    }
    if (params.expectedRole === 'artisan' && !/^\d{10}$/.test(normalizedPhone)) {
      errors.phone = 'Enter a 10-digit Indian mobile number.';
    }
  }

  if (params.mode === 'sign-in' || params.mode === 'sign-up' || params.mode === 'forgot-password') {
    if (!address) {
      errors.email = 'Enter your email address.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      errors.email = 'Enter an email address such as name@example.com.';
    }
  }

  if (params.mode === 'sign-in' || params.mode === 'sign-up' || params.mode === 'set-new-password') {
    if (!params.password) {
      errors.password = params.mode === 'set-new-password'
        ? 'Enter your new password.'
        : 'Enter your password.';
    } else if (
      (params.mode === 'sign-up' || params.mode === 'set-new-password') &&
      params.password.length < 6
    ) {
      errors.password = 'Password must be at least 6 characters.';
    }
  }

  if (params.mode === 'set-new-password') {
    if (!params.confirmPassword) {
      errors.confirmPassword = 'Confirm your new password.';
    } else if (params.confirmPassword !== params.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
  }

  return errors;
}
