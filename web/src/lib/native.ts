import { Capacitor } from '@capacitor/core';

export const NATIVE_AUTH_CALLBACK = 'org.kukirizatrust.mmsstudio://auth/callback';

export function authRedirectUrl(): string {
  return Capacitor.isNativePlatform() ? NATIVE_AUTH_CALLBACK : window.location.origin;
}
