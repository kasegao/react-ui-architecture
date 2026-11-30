export type ApiKeyFormScope = 'read' | 'write';
export type ApiKeyFormExpiry = '30' | '90' | '365' | 'never';

export type ApiKeyFormValues = {
  name: string;
  scope: ApiKeyFormScope;
  expiry: ApiKeyFormExpiry;
};

/** 入力エラーの種類。文言は、Viewが辞書から選ぶ */
export type ApiKeyNameError = 'required' | 'too-long';

export type ApiKeyFormErrors = {
  name?: ApiKeyNameError;
};

export type ApiKeyCreateViewModel =
  | {
      type: 'editing';
      values: ApiKeyFormValues;
      errors: ApiKeyFormErrors;
      /** 直前の発行が失敗した */
      submitFailed: boolean;
      onChange: (patch: Partial<ApiKeyFormValues>) => void;
      onSubmit: () => void;
      onCancel: () => void;
    }
  | { type: 'submitting'; values: ApiKeyFormValues }
  | { type: 'created'; keyName: string; secret: string; onDone: () => void };
