import { connection } from 'next/server'
import { SignUpStepprForm } from "./signup"

export default async function Page() {
  await connection()
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 p-6 md:p-10">
      <div className="w-full max-w-lg flex-col gap-6">
        <div className="min-h-svh p-8">
          <SignUpStepprForm/>
        </div>
      </div>
    </div>
  )
}
