export type PublicTurnstileConfig = {
  enabled: boolean;
  siteKey: string;
};

export type AdminTurnstileConfig = {
  enabled: boolean;
  siteKey: string;
  hasSecret: boolean;
  secretMask: string;
  updatedAt: string | null;
  updatedBy: string | null;
};

export type TurnstileVerifyResult = {
  ok: boolean;
  verified: boolean;
  secretValid?: boolean;
  hostname?: string | null;
  challengeTs?: string | null;
  message?: string;
  error?: string;
  errorCodes?: string[];
};

export function defaultPublicTurnstile(): PublicTurnstileConfig {
  return { enabled: false, siteKey: "" };
}

export function defaultAdminTurnstile(): AdminTurnstileConfig {
  return {
    enabled: false,
    siteKey: "",
    hasSecret: false,
    secretMask: "",
    updatedAt: null,
    updatedBy: null,
  };
}
