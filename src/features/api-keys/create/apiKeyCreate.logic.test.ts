import { describe, expect, it } from 'vitest';
import {
  hasErrors,
  initialFormValues,
  toCreateRequest,
  validateApiKeyForm,
} from './apiKeyCreate.logic';

describe('validateApiKeyForm', () => {
  it('名前が空白だけならエラー', () => {
    expect(validateApiKeyForm({ ...initialFormValues, name: '  ' })).toEqual({
      name: '名前を入力してください。',
    });
  });

  it('名前が40文字ならエラーなし', () => {
    const errors = validateApiKeyForm({ ...initialFormValues, name: 'あ'.repeat(40) });
    expect(hasErrors(errors)).toBe(false);
  });

  it('名前が41文字ならエラー', () => {
    expect(validateApiKeyForm({ ...initialFormValues, name: 'あ'.repeat(41) })).toEqual({
      name: '名前は40文字以内で入力してください。',
    });
  });
});

describe('toCreateRequest', () => {
  it('名前の前後の空白を除き、有効期限を日数にする', () => {
    expect(toCreateRequest({ name: ' CI ', scope: 'write', expiry: '365' })).toEqual({
      name: 'CI',
      scope: 'write',
      expiresInDays: 365,
    });
  });

  it('無期限はnullにする', () => {
    expect(toCreateRequest({ name: 'CI', scope: 'read', expiry: 'never' }).expiresInDays).toBeNull();
  });
});
