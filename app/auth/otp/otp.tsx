"use client"

import React, { useState, useRef, RefObject } from "react"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator
} from "@/components/ui/input-otp"
import { REGEXP_ONLY_DIGITS } from "input-otp"
import { Field, FieldLabel, FieldDescription, FieldError } from "@/components/ui/field"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { RefreshCwIcon } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import request from "@/lib/requests"
import { useSessionStorage } from "@/hooks/use-storage"
import { useRouter, useSearchParams } from 'next/navigation'


// export function InputOTPDemo() {
//   const [value, setValue] = useState("")
//   // <InputOTP id="disabled" maxLength={6} disabled value="123456" defaultValue="123456">
//   // <InputOTPSlot index={0} aria-invalid />
//   return (
//     <div className="space-y-2">
//     <Field className="w-fit">
//         <FieldLabel htmlFor="digits-only">Enter OTP</FieldLabel>
//         <InputOTP 
//             maxLength={6} 
//             pattern={REGEXP_ONLY_DIGITS}
//             value={value}
//             onChange={(value) => setValue(value)}
//         >
//             <InputOTPGroup>
//                 <InputOTPSlot index={0} />
//                 <InputOTPSlot index={1} />
//                 <InputOTPSlot index={2} />
//             </InputOTPGroup>
//             <InputOTPSeparator />
//             <InputOTPGroup>
//                 <InputOTPSlot index={3} />
//                 <InputOTPSlot index={4} />
//                 <InputOTPSlot index={5} />
//             </InputOTPGroup>
//         </InputOTP>
//     </Field>
//     <div className="text-center text-sm">
//         {value === "" ? (
//           <>Enter your 6 digit one-time password.</>
//         ) : (
//           <></>
//         )}
//       </div>
//     </div>
//   )
// }


export default function InputOTPForm() {
  const [ otpData, setOTPData ] = useSessionStorage("otp-data", {})
  const [ isLoading, setIsLoading ] = useState(false)
  const [invalidOTP, setInvalidOTP] = useState(false)
  const otpRef: RefObject<HTMLInputElement | null> = useRef(null)
  
  const router = useRouter()
  const searchParams = useSearchParams();

  const verificationType = searchParams.get("verification-type") || "signup"
  
  const  handleOTP = async (otp: string)=>{
    if(otp.length != 6) return
    setIsLoading(true)
    // call signup or update_user
    if(verificationType === "signup"){
        request.post('/v1/users/signup', {
            ...otpData,
            otp: otp
        }).then((resp)=>{
            setIsLoading(false)
            router.push('/auth/login?source=signup')
        }).catch((err)=>{
          setIsLoading(false)
          setInvalidOTP(true)
        })
    }
    if(verificationType === "update-user"){
        const user_id = otpData.email
        request.put(`/v1/users/${user_id}`, otpData)
        .then((resp)=>{
            setIsLoading(false)
            router.push('/auth/login')
        }).catch((err)=>{
          setIsLoading(false)
          setInvalidOTP(true)
        })
    }
  }

  return (
    <Card className="mx-auto max-w-md">
      <CardHeader>
        <CardTitle>Verify your login</CardTitle>
        <CardDescription>
          Enter the verification code we sent to your email address:{" "}
          <span className="font-medium">{otpData.email || ""}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel htmlFor="otp-verification">
              Verification code
            </FieldLabel>
            <Button variant="outline" size="xs">
              <RefreshCwIcon />
              Resend Code
            </Button>
          </div>
          <InputOTP maxLength={6} id="otp-verification" ref={otpRef} required onChange={(value) => handleOTP(value)}>
            <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
              <InputOTPSlot index={0} aria-invalid={invalidOTP}/>
              <InputOTPSlot index={1} aria-invalid={invalidOTP}/>
              <InputOTPSlot index={2} aria-invalid={invalidOTP}/>
            </InputOTPGroup>
            <InputOTPSeparator className="mx-2" />
            <InputOTPGroup className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl">
              <InputOTPSlot index={3} aria-invalid={invalidOTP}/>
              <InputOTPSlot index={4} aria-invalid={invalidOTP}/>
              <InputOTPSlot index={5} aria-invalid={invalidOTP}/>
            </InputOTPGroup>
          </InputOTP>
          <FieldDescription>
            <a href="#">I no longer have access to this email address.</a>
          </FieldDescription>
        </Field>
      </CardContent>
      <CardFooter>
        <Field>
          <Button 
            type="submit" 
            className="w-full" 
            disabled={isLoading}
            onClick={()=>{handleOTP(otpRef.current?.value || "")}}
          >
            {isLoading && (<Spinner data-icon="inline-start" />)}
            Verify
          </Button>
          {invalidOTP && (
            <FieldError>Invalid OTP.</FieldError>
          )}
          <div className="text-sm text-muted-foreground">
            Having trouble signing in?{" "}
            <a
              href="#"
              className="underline underline-offset-4 transition-colors hover:text-primary"
            >
              Contact support
            </a>
          </div>
        </Field>
      </CardFooter>
    </Card>
  )
}

export  function InputOTPFormSkeleton() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="aspect-video w-full" />
      </CardContent>
    </Card>
  )
}