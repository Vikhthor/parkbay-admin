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
import { useSessionStorage } from "@/hooks/use-storage"
import { toast } from "sonner"
import request from "@/lib/requests"
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useRef, ReactElement, useEffect } from "react"
import { AlertCircleIcon, CircleCheckIcon } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import { Spinner } from "@/components/ui/spinner"

interface ResourcePermissions {
    "read": boolean,
    "write": boolean,
    "create": boolean,
    "delete": boolean
}

export default function LoginForm() {
  const [ isLoading, setIsLoading ] = useState(false)
  const [ authToken, setAuthToken ] = useSessionStorage("auth-token", "")
  const [ sessionUser, setSessionUser ] = useSessionStorage("session-user", {})
  const [ userParks, setUserParks ] = useSessionStorage("user-parks", [])
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})
  const [invalidInput, setInvalidInput] = useState(false)
  const [loginError, setLoginError] = useState("")
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();

  const redirectSource = searchParams.get("source")
  let showSignupSuccess = false
  if(redirectSource === "signup"){
    showSignupSuccess = true
  }

  const getRedirectURL = (userPerm: Record<string, ResourcePermissions>)=>{
    let redirectURL = '/operations/dashboard'
    return redirectURL
  }
  
  const  handleLogin = async ()=>{
    setIsLoading(true)
    const params = new URLSearchParams();
    params.append("username", emailRef.current?.value || "");
    params.append("password", passwordRef.current?.value || "");
    const headers = {'Content-Type': 'application/x-www-form-urlencoded'}
    request.post('/v1/users/token', params, headers).then((resp)=>{
        if (resp && resp.access_token) {
            setAuthToken(resp.access_token)
            setSessionUser(resp.user)
            const redirectURL = getRedirectURL(resp.user.user_permissions)
            getUserParks(resp.access_token, redirectURL)
        } else {
            setInvalidInput(true)
            setIsLoading(false)
        }
    }).catch((err)=>{
      setLoginError("Something went wrong")
      setIsLoading(false)
    })
    // TODO: Fetch and store user permissions in LocalStorage
  }

  const getUserParks = async (access_token: string, redirectURL: string)=>{
    const headers = {"Authorization": `Bearer ${access_token}`}
    request.get('/v1/parks', null, headers).then((resp)=>{
      if(resp && resp.length){
        setUserParks(resp)
        setParkData(resp[0])
        router.push(redirectURL)
      }
      setIsLoading(false)
    })
  }

  useEffect(()=>{
    if(showSignupSuccess){
      toast("Signup Successful", {
        description: "Account creation successful. Pleaase login",
        duration: Infinity,
        closeButton: true,
      })
    }
  }, [])

  useEffect(()=>{
    if(authToken && parkData.id){
        const redirectURL = getRedirectURL(sessionUser.user_permissions)
        router.push(redirectURL)
    }
  }, [authToken])

  return (
    <div>
      {showSignupSuccess && (
        <Alert variant="success" className="w-full max-w-sm my-8">
          <CircleCheckIcon />
          <AlertTitle>Signup Successful</AlertTitle>
          <AlertDescription>
            Account created successfully. You can continue with login.
          </AlertDescription>
      </Alert>
      )}
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
          </CardDescription>
          <CardAction>
            <Button variant="link" render={(<a href="/auth/signup"/>)}>Sign Up</Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          <form>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  ref={emailRef}
                  aria-invalid={invalidInput}
                  required
                />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center">
                  <Label htmlFor="password">Password</Label>
                  <a
                    href="/auth/password-reset"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input id="password" type="password" required ref={passwordRef} aria-invalid={invalidInput} />
              </div>
            </div>
          </form>
          {(invalidInput || loginError) && (
              <Alert variant="destructive" className="max-w-md my-4">
                  <AlertCircleIcon />
                  <AlertTitle>Login failed</AlertTitle>
                  <AlertDescription>
                      {loginError || "Invalid Email or Password"}
                  </AlertDescription>
              </Alert>
          )}
        </CardContent>
        <CardFooter className="flex-col gap-2">
          <Button type="submit" className="w-full" onClick={handleLogin} disabled={isLoading}>
            {isLoading && (<Spinner data-icon="inline-start" />)}
            Login
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
