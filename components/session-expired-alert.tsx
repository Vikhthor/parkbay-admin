import { useRouter, useSearchParams } from 'next/navigation'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"


export default function SessionExpiredAlert({ 
    open,
    onClose = ()=>{}
}:{
    open: boolean
    onClose?: Function
}) {
  const router = useRouter();

  const routeToLogin = () => {
    onClose()
    router.push('/auth/login')
  }

  return (
    <div className="flex items-center justify-center">
        <Dialog open={open}>
            <DialogContent showCloseButton={false}>
            <DialogHeader>
                <DialogTitle>Session Expired</DialogTitle>
                <DialogDescription>
                Your session has timed out. Please login again
                to continue where you left off.
                </DialogDescription>
            </DialogHeader>
            <DialogFooter>
                <Button 
                    className="w-full"
                    onClick={routeToLogin}
                >
                    Login Again
                </Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>
    </div>
  )
}