import LoginForm from "./login/login"
import { Suspense } from "react";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
        <div className="w-full max-w-lg flex-col gap-6">
          <div className="min-h-svh p-8">
            <LoginForm/>
          </div>
        </div>
      </div>
    </Suspense>
  )
}
