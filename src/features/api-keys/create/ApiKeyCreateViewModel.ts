export type ApiKeyFormScope = 'read' | 'write';
export type ApiKeyFormExpiry = '30' | '90' | '365' | 'never';

export type ApiKeyFormValues = {
  name: string;
  scope: ApiKeyFormScope;
  expiry: ApiKeyFormExpiry;
};

export type ApiKeyFormErrors = {
  name?: string;
};

export type ApiKeyCreateViewModel =
  | {
      type: 'editing';
      values: ApiKeyFormValues;
      errors: ApiKeyFormErrors;
      submitError: string | null;
      onChange: (patch: Partial<ApiKeyFormValues>) => void;
      onSubmit: () => void;
      onCancel: () => void;
    }
  | { type: 'submitting'; values: ApiKeyFormValues }
  | { type: 'created'; keyName: string; secret: string; onDone: () => void };
