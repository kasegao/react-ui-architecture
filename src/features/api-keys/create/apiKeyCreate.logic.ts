import type { CreateApiKeyRequest } from '../../../api/types';
import type { ApiKeyFormErrors, ApiKeyFormValues } from './ApiKeyCreateViewModel';

export const NAME_MAX_LENGTH = 40;

export const initialFormValues: ApiKeyFormValues = { name: '', scope: 'read', expiry: '90' };

export function validateApiKeyForm(values: ApiKeyFormValues): ApiKeyFormErrors {
  const name = values.name.trim();
  if (name === '') return { name: '名前を入力してください。' };
  if (name.length > NAME_MAX_LENGTH) {
    return { name: `名前は${NAME_MAX_LENGTH}文字以内で入力してください。` };
  }
  return {};
}

export function hasErrors(errors: ApiKeyFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function toCreateRequest(values: ApiKeyFormValues): CreateApiKeyRequest {
  return {
    name: values.name.trim(),
    scope: values.scope,
    expiresInDays: values.expiry === 'never' ? null : Number(values.expiry),
  };
}
