import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { apiKeysApi } from '../../../api/client';
import { apiKeysQueryKey } from '../queryKey';
import type { ApiKeyCreateViewModel } from './ApiKeyCreateViewModel';
import {
  hasErrors,
  initialFormValues,
  toCreateRequest,
  validateApiKeyForm,
} from './apiKeyCreate.logic';

export function useApiKeyCreate(options: {
  onDone: () => void;
  onCancel: () => void;
}): ApiKeyCreateViewModel {
  const queryClient = useQueryClient();
  const [values, setValues] = useState(initialFormValues);
  // Do not show validation errors until a submit has been attempted
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const create = useMutation({
    mutationFn: apiKeysApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: apiKeysQueryKey }),
  });

  if (create.isSuccess) {
    return {
      type: 'created',
      keyName: create.data.apiKey.name,
      secret: create.data.secret,
      onDone: options.onDone,
    };
  }
  if (create.isPending) return { type: 'submitting', values };

  return {
    type: 'editing',
    values,
    errors: submitAttempted ? validateApiKeyForm(values) : {},
    submitFailed: create.isError,
    onChange: (patch) => setValues((current) => ({ ...current, ...patch })),
    onSubmit: () => {
      setSubmitAttempted(true);
      if (hasErrors(validateApiKeyForm(values))) return;
      create.mutate(toCreateRequest(values));
    },
    onCancel: options.onCancel,
  };
}
