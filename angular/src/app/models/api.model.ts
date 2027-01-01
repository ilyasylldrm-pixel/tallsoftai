export interface VatanSmsConfigResponse {
  ok: boolean;
  configured: boolean;
  defaultSender: string;
  missingKeys: string[];
  maxBatchRecipients: number;
  maxMessageLength: number;
}

export interface KolayGelsinConfigResponse {
  ok: boolean;
  configured: boolean;
  env: 'test' | 'prod';
  missingKeys: string[];
}

export interface ApiKeyRecord {
  id: string;
  name: string;
  environment: 'live' | 'test';
  keyPrefix: string;
  keyLast4: string;
  maskedKey: string;
  scopes: string[];
  rateLimitPerMin: number;
  status: 'active' | 'revoked';
  isExpired: boolean;
  createdAtIso: string;
  expiresAtIso: string | null;
  lastUsedAtIso: string | null;
  usageCount: number;
  notes: string;
}

export interface AdminAuthStatusResponse {
  ok: boolean;
  mode: 'env' | 'claimed' | 'unclaimed';
  requiresSetup: boolean;
  authenticated: boolean;
}

export interface AdminAuthTokenResponse {
  ok: boolean;
  token?: string;
  expiresAtIso?: string;
  mode?: 'env' | 'claimed';
  error?: string;
}

export interface ApiKeyListResponse {
  ok: boolean;
  keys: ApiKeyRecord[];
  error?: string;
}

export interface ApiKeyCreateResponse {
  ok: boolean;
  key?: ApiKeyRecord;
  secretOnce?: string;
  error?: string;
}

export interface QuoteItemInput {
  sku: string;
  quantity: number;
}
