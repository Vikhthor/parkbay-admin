"use client"

import { Spinner } from "@/components/ui/spinner"
import { useSessionStorage } from "@/hooks/use-storage"
import { useEffect } from "react"
import { useRouter } from 'next/navigation'

export default function Page() {
  const [ authToken, setAuthToken ] = useSessionStorage("auth-token", "")
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})
  const router = useRouter();

  useEffect(()=>{
    if(authToken && parkData.id){
        router.push('/operations/dashboard')
    } else {
      router.push('/auth/login')
    }
  }, [authToken])

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh p-6 gap-2">
      <Spinner data-icon="inline-start"/>
      Loading
    </div>
  )
}
