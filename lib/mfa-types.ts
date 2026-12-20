export type MfaMethod = 'totp' | 'email' | 'recovery'
export type MfaState = {totp_enabled:boolean;email_enabled:boolean;recovery_remaining:number;masked_email:string;password_required:boolean;email_available:boolean}
export type MfaChallenge = {methods:MfaMethod[];preferred:MfaMethod;masked_email:string;expires_at:string;resend_at?:string|null;delivery?:string}
export type MfaResult = {ok:boolean;error?:string;secret?:string;qr?:string;recovery_codes?:string[]|null;proof?:string;state?:MfaState;challenge?:MfaChallenge;delivery?:string;resend_at?:string;needs_sign_in?:boolean}
