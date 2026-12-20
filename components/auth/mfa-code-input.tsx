'use client'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'

export function MfaCodeInput({value,onChange,onComplete,disabled=false}:{value:string;onChange:(value:string)=>void;onComplete:(value:string)=>void;disabled?:boolean}) {
  return <div className="space-y-2"><label htmlFor="mfa-code" className="text-sm font-medium">Verification code</label>
    <InputOTP id="mfa-code" maxLength={6} value={value} onChange={onChange} onComplete={onComplete}
      disabled={disabled} autoComplete="one-time-code" inputMode="numeric" pattern="^[0-9]*$"
      pasteTransformer={text=>text.replace(/[ -]/g,'')}>
      <InputOTPGroup>{Array.from({length:6},(_,index)=><InputOTPSlot className="h-11 w-11 text-base" key={index} index={index}/>)}</InputOTPGroup>
    </InputOTP></div>
}
