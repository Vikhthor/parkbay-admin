"use client"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  CheckIcon,
  CreditCardIcon,
  InfoIcon,
  MailIcon,
  SearchIcon,
  CircleAlertIcon,
  XIcon,
  EyeIcon,
  EyeOffIcon
} from "lucide-react"
import { Spinner } from "@/components/ui/spinner"
import { Checkbox } from "@/components/ui/checkbox"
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
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PhoneInput } from "@/components/reui/phone-input"
import { Textarea } from "@/components/ui/textarea"
import request from "@/lib/requests"
import { RefObject, useId, useMemo, useState, useRef } from "react"
import { useSessionStorage } from "@/hooks/use-storage"
import { useRouter, useSearchParams } from 'next/navigation'

import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTrigger,
} from "@/components/reui/stepper"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"

export function SignUpStepprForm() {
  const id = useId()
  const [ isLoading, setIsLoading ] = useState(false)
  const [signupError, setSignupError] = useState("")
  const [formData, setFormData] = useState({} as Record<string, any>)
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isVisible, setIsVisible] = useState<boolean>(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [allowNextStep, setAllowNextStep] = useState(false)
  const [ otpData, setOTPData ] = useSessionStorage("otp-data", {})
  const router = useRouter()
  const searchParams = useSearchParams();

  const firstNameRef = useRef(null);
  const lastNameRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmPasswordRef = useRef(null);
  const orgNameRef: RefObject<HTMLInputElement | null> = useRef(null);
  const addressRef: RefObject<HTMLInputElement | null> = useRef(null);

  const park_id = searchParams.get("park_id")

  const toggleVisibility = () => setIsVisible((prevState) => !prevState)

  const  handleSignUp = async ()=>{
    setIsLoading(true)
    request.get('/v1/users/otp', {
        email: formData.email,
    }).then((resp)=>{
        setOTPData({
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone_number,
            password: password,
            park_id: park_id,
            park: {
                park_name: formData.park_name || orgNameRef.current?.value,
                address: formData.address || addressRef.current?.value,
                city: formData.city,
                state: formData.state,
                country: formData.country || countries[0]?.label
            },
            tmp_id: resp.tmp_id
        })
        setIsLoading(false)
        router.push('/auth/otp')
    }).catch((err)=>{
        setSignupError("Error with signup")
        setIsLoading(false)
    })
  }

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

  const steps = ["Profile", "Authentication", "Park"]

  const countries = [
    { value: "ng", label: "Nigeria", flag: "\u{1F1F3}\u{1F1EC}" },
    { value: "us", label: "United States", flag: "\u{1F1FA}\u{1F1F8}" },
    { value: "gb", label: "United Kingdom", flag: "\u{1F1EC}\u{1F1E7}" },
    { value: "de", label: "Germany", flag: "\u{1F1E9}\u{1F1EA}" },
    { value: "fr", label: "France", flag: "\u{1F1EB}\u{1F1F7}" },
    { value: "jp", label: "Japan", flag: "\u{1F1EF}\u{1F1F5}" },
    { value: "au", label: "Australia", flag: "\u{1F1E6}\u{1F1FA}" },
  ]

  const updateFormData = (key: string, value: string)=>{
    setFormData((currentData)=>{
        currentData[key] = value
        return currentData
    })
    if(key === "confirm_password"){
        setConfirmPassword(value)
    }
    checkValidInput()
  }

  const checkValidInput = ()=>{
    const stepRequiredFields: Record<number, RefObject<HTMLInputElement | null>[]> = {
        1: [firstNameRef, lastNameRef, emailRef],
        2: [confirmPasswordRef],
        3: [addressRef]
    }
    const currentRequiredFields = stepRequiredFields[currentStep]
    let shouldAllowNextStep = true
    currentRequiredFields?.map((ref)=>{
        if(!ref?.current?.value){
            shouldAllowNextStep = false
        }
        if(currentStep === 1 && !formData["phone_number"]){
            shouldAllowNextStep = false
        }
        if(currentStep === 2){
            if(strengthScore < 5){
                shouldAllowNextStep = false
            }
            if(ref == confirmPasswordRef && password != ref?.current?.value){
                shouldAllowNextStep = false
            }
        }
    })
    setAllowNextStep(shouldAllowNextStep)
  }

  const showNextStep = ()=>{
    setCurrentStep((prev) => prev + 1)
    setAllowNextStep(false)
  }

  return (
    <Stepper
      value={currentStep}
      onValueChange={setCurrentStep}
      className="w-full max-w-md space-y-8"
    >
        <StepperNav>
            {steps.map((step, idx) => (
            <StepperItem key={step} step={idx+1}>
                <StepperTrigger>
                <StepperIndicator className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=completed]:bg-green-500 data-[state=completed]:text-white data-[state=inactive]:text-gray-500">
                    {idx+1}
                </StepperIndicator>
                </StepperTrigger>
                {steps.length > (idx+1) && (
                <StepperSeparator className="group-data-[state=completed]/step:bg-green-500" />
                )}
            </StepperItem>
            ))}
        </StepperNav>
        
        <StepperPanel className="text-sm">
            <StepperContent
                className="w-full items-center justify-center"
                key={"Profile"}
                value={1}
            >
                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">User Profile</CardTitle>
                        <CardDescription>
                            Enter your profile details below to create your account
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup>
                            <FieldSet>
                                <FieldLegend>User Details</FieldLegend>
                                <FieldDescription>
                                    Fields with asterix (*) are required
                                </FieldDescription>
                            </FieldSet>
                            <FieldGroup>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="first-name">
                                        First Name <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <Input
                                        id="first-name"
                                        ref={firstNameRef}
                                        placeholder="John"
                                        onChange={(e)=>{updateFormData('first_name', e.target.value)}}
                                        required
                                        />
                                    </Field>
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="last-name">
                                        Last Name <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <Input
                                        id="last-name"
                                        ref={lastNameRef}
                                        placeholder="Doe"
                                        onChange={(e)=>{updateFormData('last_name', e.target.value)}}
                                        required
                                        />
                                    </Field>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="email">
                                        Email <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <InputGroup>
                                            <InputGroupInput 
                                                type="email" 
                                                ref={emailRef}
                                                placeholder="Enter your email" 
                                                onChange={(e)=>{updateFormData('email', e.target.value)}}
                                                required
                                            />
                                            <InputGroupAddon>
                                                <MailIcon />
                                            </InputGroupAddon>
                                        </InputGroup>
                                    </Field>
                                    <Field className="max-w-md">
                                        <FieldLabel htmlFor="phone">
                                        Phone Number <span className="text-destructive">*</span>
                                        </FieldLabel>
                                        <PhoneInput 
                                            value="+234" 
                                            placeholder="Enter phone number" 
                                            onChange={(value)=>{updateFormData('phone_number', value)}}
                                        />
                                    </Field>
                                </div>
                            </FieldGroup>
                        </FieldGroup>
                    </CardContent>
                </Card>
            </StepperContent>
            <StepperContent
                className="w-full items-center justify-center"
                key={"Authentication"}
                value={2}
            >
                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">User Authentication</CardTitle>
                        <CardDescription>
                            Enter your login password below
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup>
                            <FieldSet>
                                <FieldLegend>User Password</FieldLegend>
                                <FieldDescription>
                                    Fields with asterix (*) are required
                                </FieldDescription>
                            </FieldSet>
                            <FieldGroup>
                                <Field className="max-w-md">
                                    <FieldLabel htmlFor="inline-end-input">Password <span className="text-destructive">*</span></FieldLabel>
                                    <div className="relative">
                                        <Input
                                            aria-describedby={`${id}-description`}
                                            className="pe-9"
                                            id={id}
                                            ref={passwordRef}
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

                                <Field className="max-w-md">
                                    <FieldLabel htmlFor="inline-end-input">Confirm Password <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup>
                                        <InputGroupInput
                                            id="inline-end-input"
                                            type={isVisible ? "text" : "password"}
                                            placeholder="Confirm password"
                                            aria-invalid={password !== confirmPassword}
                                            ref={confirmPasswordRef}
                                            onChange={(e)=>{updateFormData('confirm_password', e.target.value)}}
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
                                    <FieldDescription>Re-enter the password.</FieldDescription>
                                </Field>
                            </FieldGroup>
                        </FieldGroup>
                    </CardContent>
                </Card>
            </StepperContent>
            <StepperContent
                className="w-full items-center justify-center"
                key={3}
                value={3}
            >
                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-xl">Park Profile</CardTitle>
                        <CardDescription>
                            Enter your park details below to create your account
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FieldGroup>
                            <FieldSet>
                                <FieldLegend>Park Details</FieldLegend>
                                <FieldDescription>
                                    Fields with asterix (*) are required
                                </FieldDescription>
                            </FieldSet>

                            <FieldGroup>
                                <Field>
                                <FieldLabel htmlFor="park-name">Park Name<span className="text-destructive">*</span></FieldLabel>
                                <Input 
                                    id="park-name" 
                                    type="text" 
                                    ref={orgNameRef}
                                    placeholder="City Park" 
                                    onChange={(e)=>{updateFormData('park_name', e.target.value)}}
                                    required
                                />
                                </Field>
                                <Field>
                                <FieldLabel htmlFor="street">Address<span className="text-destructive">*</span></FieldLabel>
                                <Input 
                                    id="street" 
                                    type="text" 
                                    ref={addressRef}
                                    placeholder="123 Main St" 
                                    onChange={(e)=>{updateFormData('address_line_1', e.target.value)}}
                                    required
                                />
                                </Field>
                                <div className="grid grid-cols-2 gap-4">
                                <Field>
                                    <FieldLabel htmlFor="city">City</FieldLabel>
                                    <Input 
                                        id="city" 
                                        type="text" 
                                        placeholder="" 
                                        onChange={(e)=>{updateFormData('city', e.target.value)}}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="state">State</FieldLabel>
                                    <Input 
                                        id="state" 
                                        type="text" 
                                        placeholder="" 
                                        onChange={(e)=>{updateFormData('state', e.target.value)}}
                                    />
                                </Field>
                                </div>
                                <Field className="max-w-xs">
                                    <FieldLabel htmlFor="street">Country<span className="text-destructive">*</span></FieldLabel>
                                    <Select 
                                        defaultValue={countries[0]} 
                                        items={countries}
                                        onValueChange={(country)=>{updateFormData('country', country?.label || "")}}
                                    >
                                        <SelectTrigger>
                                        <SelectValue>
                                            {(item: (typeof countries)[number]) => (
                                            <span className="flex items-center gap-2">
                                                <span>{item?.flag}</span>
                                                <span>{item?.label}</span>
                                            </span>
                                            )}
                                        </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent alignItemWithTrigger={false}>
                                        <SelectGroup>
                                            {countries.map((country) => (
                                            <SelectItem 
                                                key={country.value} 
                                                value={country} 
                                            >
                                                <span className="flex items-center gap-2">
                                                <span>{country.flag}</span>
                                                <span>{country.label}</span>
                                                </span>
                                            </SelectItem>
                                            ))}
                                        </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </FieldGroup>
                        
                            {!park_id && (<></>)}
                            <Field orientation="horizontal" className="text-center">
                                <Button 
                                    type="submit" 
                                    disabled={isLoading}
                                    onClick={(e)=>{handleSignUp()}}
                                >
                                    {isLoading && (<Spinner data-icon="inline-start" />)}
                                    Create Account
                                </Button>
                                <Button variant="outline" type="button">
                                Cancel
                                </Button>
                            </Field>
                        </FieldGroup>
                    </CardContent>
                </Card>
                <FieldDescription className="px-6 text-center">
                    By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
                    and <a href="#">Privacy Policy</a>.
                </FieldDescription>
            </StepperContent>
        </StepperPanel>
        <div className="flex items-center justify-between gap-2.5">
            <Button
            variant="outline"
            onClick={() => setCurrentStep((prev) => prev - 1)}
            disabled={currentStep === 1}
            >
            Previous
            </Button>
            <Button
            variant="outline"
            onClick={showNextStep}
            disabled={currentStep === steps.length || !allowNextStep}
            >
            Next
            </Button>
        </div>
        <div>
            {signupError && (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertTitle>Error! Something went wrong</AlertTitle>
                    <AlertDescription>
                        Please try again. If the problem persists, contact support.
                    </AlertDescription>
                </Alert>
            )}
        </div>
    </Stepper>
  )
}
