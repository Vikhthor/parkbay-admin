"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  CheckIcon,
  XIcon,
  EyeIcon,
  EyeOffIcon,
  CircleAlertIcon
} from "lucide-react"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldError
} from "@/components/ui/field"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import request from "@/lib/requests"
import { useId, useMemo, useState, useRef } from "react"
import { useRouter, useSearchParams } from 'next/navigation'
import { useSessionStorage } from "@/hooks/use-storage"

// See Advanced password strength indicator with progress in https://reui.io/components/input

export default function PasswordResetForm() {
  const id = useId()
  const [ isLoading, setIsLoading ] = useState(false)
  const [passwordResetError, setPasswordResetError] = useState("")
  const [password, setPassword] = useState("")
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isMatchingPassword, setIsMatchingPassword] = useState<boolean>(false)
  const [ otpData, setOTPData ] = useSessionStorage("otp-data", {})
  const router = useRouter()
    const searchParams = useSearchParams();

  const user_id = searchParams.get("user_id") || ""
  const [userId, setUserId] = useState(user_id)

  const toggleVisibility = () => setIsVisible((prevState) => !prevState)

  const confirmPasswordRef = useRef<HTMLInputElement>(null);

  const checkStrength = (pass: string) => {
    const requirements = [
      { regex: /.{8,}/, text: "At least 8 characters" },
      { regex: /[0-9]/, text: "At least 1 number" },
      { regex: /[a-z]/, text: "At least 1 lowercase letter" },
      { regex: /[A-Z]/, text: "At least 1 uppercase letter" },
      {
        regex: /[!@#$%^&*(),.?":{}|<>]/,
        text: "At least 1 special character",
      },
    ]
    return requirements.map((req) => ({
      met: req.regex.test(pass),
      text: req.text,
    }))
  }

  const strength = checkStrength(password)

  const strengthScore = useMemo(() => {
    return strength.filter((req) => req.met).length
  }, [strength])

  const getStrengthColor = (score: number) => {
    if (score === 0) return "bg-border"
    if (score <= 1) return "bg-red-500"
    if (score <= 2) return "bg-orange-500"
    if (score <= 3) return "bg-amber-500"
    if (score <= 4) return "bg-green-500"
    return "bg-emerald-500"
  }

  const getStrengthText = (score: number) => {
    if (score === 0) return "Enter a password"
    if (score <= 2) return "Weak security"
    if (score <= 4) return "Medium security"
    return "Strong security"
  }

  const checkPasswordMatch = (confirm_pwd: string) => {
    if(confirm_pwd !== password){
        setIsMatchingPassword(false)
    } else {
        setIsMatchingPassword(true)
    }
    setConfirmPassword(confirm_pwd)
  }

  const handleReset = async ()=>{
    console.log("isMatchingPassword", isMatchingPassword)
    if(!isMatchingPassword){
        return
    }
    setIsLoading(true)
    request.get('/v1/users/otp', {
        email: userId,
    }).then((resp)=>{
        setOTPData({
            email: userId,
            password: password,
            tmp_id: resp.tmp_id
        })
        setIsLoading(false)
        router.push('/auth/otp?verification-type=update-user')
    }).catch((err)=>{
        setPasswordResetError("Password reset error")
        setIsLoading(false)
    })
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        {/* <CardTitle>Reset Password</CardTitle>
        <CardDescription>
          Enter your email and new password below
        </CardDescription> */}
        {/* <CardAction>
          <Button variant="link">Sign Up</Button>
        </CardAction> */}
      </CardHeader>
      <CardContent>
        <form>
          <FieldGroup>
            <FieldSet>
              <FieldLegend>Reset Password</FieldLegend>
              <FieldDescription>
                Fields with asterix (*) are required
              </FieldDescription>
              <FieldGroup>
                <Field className="max-w-sm">
                      <div className="grid gap-2">
                        <FieldLabel htmlFor="email">Email <span className="text-destructive">*</span></FieldLabel>
                        <Input
                          id="email"
                          type="email"
                          placeholder="m@example.com"
                          value={userId}
                          // hidden={Boolean(userId)}
                          onChange={(e)=>{setUserId(e.target.value)}}
                          required
                        />
                      </div>
                      <FieldLabel htmlFor="inline-end-input">Password <span className="text-destructive">*</span></FieldLabel>
                      <div className="relative">
                          <Input
                              aria-describedby={`${id}-description`}
                              className="pe-9"
                              id={id}
                              onChange={(e) => setPassword(e.target.value)}
                              placeholder="Create a strong password"
                              type={isVisible ? "text" : "password"}
                              value={password}
                          />
                          <button
                              aria-controls="password"
                              aria-label={isVisible ? "Hide password" : "Show password"}
                              aria-pressed={isVisible}
                              className="text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                              onClick={toggleVisibility}
                              type="button"
                          >
                              {isVisible ? (
                              <EyeOffIcon  className="size-3.5" aria-hidden="true" />
                              ) : (
                              <EyeIcon  className="size-3.5" aria-hidden="true" />
                              )}
                          </button>
                      </div>
                </Field>
                {/* Segmented Progress Bar */}
                <div
                      aria-label="Password strength"
                      aria-valuemax={5}
                      aria-valuemin={0}
                      aria-valuenow={strengthScore}
                      className="mt-3 mb-4 flex gap-1"
                      role="progressbar"
                  >
                      {[...Array(5)].map((_, i) => (
                      <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                          i < strengthScore ? getStrengthColor(strengthScore) : "bg-border"
                          }`}
                      />
                      ))}
                </div>

                <div className="mb-3 flex items-center justify-between">
                  <p
                  className="text-foreground text-sm font-medium"
                  id={`${id}-description`}
                  >
                  {getStrengthText(strengthScore)}
                  </p>
                  <span className="text-muted-foreground text-xs">
                  {strengthScore}/5 requirements met
                  </span>
                </div>

                <ul aria-label="Password requirements" className="space-y-1.5">
                  {strength.map((req) => (
                  <li className="flex items-center gap-1" key={req.text}>
                      {req.met ? (
                      <CheckIcon  className="size-3.5 text-emerald-500" aria-hidden="true" />
                      ) : (
                      <XIcon  className="text-muted-foreground/60 size-3.5" aria-hidden="true" />
                      )}
                      <span
                      className={`text-xs transition-colors ${req.met ? "text-emerald-600" : "text-muted-foreground"}`}
                      >
                      {req.text}
                      <span className="sr-only">
                          {req.met ? " - Requirement met" : " - Requirement not met"}
                      </span>
                      </span>
                  </li>
                  ))}
                </ul>

                <Field className="max-w-sm">
                      <FieldLabel htmlFor="inline-end-input">Confirm Password <span className="text-destructive">*</span></FieldLabel>
                      <InputGroup>
                          <InputGroupInput
                              id="inline-end-input"
                              type={isVisible ? "text" : "password"}
                              placeholder="Confirm password"
                              aria-invalid={password !== confirmPassword}
                              ref={confirmPasswordRef}
                              onChange={(e) => checkPasswordMatch(e.target.value)}
                          />
                          <button
                              aria-controls="password"
                              aria-label={isVisible ? "Hide password" : "Show password"}
                              aria-pressed={isVisible}
                              className="text-muted-foreground/80 hover:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 absolute inset-y-0 end-0 flex h-full w-9 items-center justify-center rounded-e-md transition-[color,box-shadow] outline-none focus:z-10 focus-visible:ring-[3px] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
                              onClick={toggleVisibility}
                              type="button"
                          >
                              {isVisible ? (
                              <EyeOffIcon  className="size-3.5" aria-hidden="true" />
                              ) : (
                              <EyeIcon  className="size-3.5" aria-hidden="true" />
                              )}
                          </button>
                      </InputGroup>
                      {!isMatchingPassword && (<FieldError>Password mismatch</FieldError>)}
                      <FieldDescription>Re-enter the password.</FieldDescription>
                  </Field>
              </FieldGroup>
            </FieldSet>
            <Field orientation="horizontal">
              {passwordResetError && (
                  <Alert variant="destructive">
                      <CircleAlertIcon />
                      <AlertTitle>Error! Something went wrong</AlertTitle>
                      <AlertDescription>
                          Please try again. If the problem persists, contact support.
                      </AlertDescription>
                  </Alert>
              )}
              <Button disabled={!isMatchingPassword} onClick={handleReset}>Reset Password</Button>
              <Button variant="outline" type="button">
                Cancel
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
