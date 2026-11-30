export type ApiKeyFormScope = 'read' | 'write';
export type ApiKeyFormExpiry = '30' | '90' | '365' | 'never';

export type ApiKeyFormValues = {
  name: string;
  scope: ApiKeyFormScope;
  expiry: ApiKeyFormExpiry;
};

/** Kind of validation error. The View picks the text from the dictionary */
export type ApiKeyNameError = 'required' | 'too-long';

export type ApiKeyFormErrors = {
  name?: ApiKeyNameError;
};

export type ApiKeyCreateViewModel =
  | {
      type: 'editing';
      values: ApiKeyFormValues;
      errors: ApiKeyFormErrors;
      /** The last attempt to create failed */
      submitFailed: boolean;
      onChange: (patch: Partial<ApiKeyFormValues>) => void;
      onSubmit: () => void;
      onCancel: () => void;
    }
  | { type: 'submitting'; values: ApiKeyFormValues }
  | { type: 'created'; keyName: string; secret: string; onDone: () => void };
