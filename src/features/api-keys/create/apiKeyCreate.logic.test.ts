import { describe, expect, it } from 'vitest';
import {
  hasErrors,
  initialFormValues,
  toCreateRequest,
  validateApiKeyForm,
} from './apiKeyCreate.logic';

describe('validateApiKeyForm', () => {
  it('is an error when the name is only whitespace', () => {
    expect(validateApiKeyForm({ ...initialFormValues, name: '  ' })).toEqual({
      name: 'required',
    });
  });

  it('has no error when the name is 40 characters', () => {
    const errors = validateApiKeyForm({ ...initialFormValues, name: 'あ'.repeat(40) });
    expect(hasErrors(errors)).toBe(false);
  });

  it('is an error when the name is 41 characters', () => {
    expect(validateApiKeyForm({ ...initialFormValues, name: 'あ'.repeat(41) })).toEqual({
      name: 'too-long',
    });
  });
});

describe('toCreateRequest', () => {
  it('trims the name and turns the expiry into days', () => {
    expect(toCreateRequest({ name: ' CI ', scope: 'write', expiry: '365' })).toEqual({
      name: 'CI',
      scope: 'write',
      expiresInDays: 365,
    });
  });

  it('turns never into null', () => {
    expect(toCreateRequest({ name: 'CI', scope: 'read', expiry: 'never' }).expiresInDays).toBeNull();
  });
});
