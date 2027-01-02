import assert from 'node:assert/strict';
import test from 'node:test';
import { getAuthError, readAuthParams, validateAuthForm } from '../auth-helpers.ts';

test('getAuthError maps core Supabase and DB trigger errors', () => {
  assert.match(getAuthError('invalid_credentials', 400), /email or password is incorrect/i);
  assert.match(getAuthError('email_not_confirmed', 400), /awaiting confirmation/i);
  assert.match(getAuthError('same_password', 422), /different from your previous password/i);
  assert.match(getAuthError('otp_expired', 403), /expired or was already used/i);
  assert.match(getAuthError('user_already_exists', 422), /already exists/i);
  assert.match(
    getAuthError('unexpected_failure', 500, 'duplicate key value violates unique constraint "profiles_phone_number_key"'),
    /mobile number is already linked/i
  );
  assert.match(getAuthError(undefined, 500), /couldn’t complete your request/i);
});

test('readAuthParams reads fragment and query parameters', () => {
  const hashUrl = new URL('http://localhost:8081/artisan-login#access_token=abc&type=recovery');
  const readHash = readAuthParams(hashUrl);
  assert.equal(readHash('access_token'), 'abc');
  assert.equal(readHash('type'), 'recovery');

  const queryUrl = new URL('kalasetu://artisan-login?code=pkce-123&type=signup');
  const readQuery = readAuthParams(queryUrl);
  assert.equal(readQuery('code'), 'pkce-123');
  assert.equal(readQuery('type'), 'signup');
});

test('validateAuthForm validates sign-in, sign-up, forgot-password, and set-new-password', () => {
  const signInErrs = validateAuthForm({
    mode: 'sign-in',
    expectedRole: 'artisan',
    fullName: '',
    phoneNumber: '',
    email: 'bad-email',
    password: '',
    confirmPassword: '',
  });
  assert.ok(signInErrs.email);
  assert.ok(signInErrs.password);

  const artisanSignUpErrs = validateAuthForm({
    mode: 'sign-up',
    expectedRole: 'artisan',
    fullName: '  ',
    phoneNumber: '12345',
    email: 'maker@example.com',
    password: '123',
    confirmPassword: '',
  });
  assert.ok(artisanSignUpErrs.name);
  assert.ok(artisanSignUpErrs.phone);
  assert.ok(artisanSignUpErrs.password);

  const customerSignUpOk = validateAuthForm({
    mode: 'sign-up',
    expectedRole: 'customer',
    fullName: 'Asha',
    phoneNumber: '',
    email: 'asha@example.com',
    password: 'secret-password',
    confirmPassword: '',
  });
  assert.deepEqual(customerSignUpOk, {});

  const forgotErrs = validateAuthForm({
    mode: 'forgot-password',
    expectedRole: 'artisan',
    fullName: '',
    phoneNumber: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  assert.ok(forgotErrs.email);
  assert.equal(forgotErrs.password, undefined);

  const resetMismatch = validateAuthForm({
    mode: 'set-new-password',
    expectedRole: 'artisan',
    fullName: '',
    phoneNumber: '',
    email: '',
    password: 'newpassword1',
    confirmPassword: 'newpassword2',
  });
  assert.match(resetMismatch.confirmPassword || '', /do not match/i);
});
