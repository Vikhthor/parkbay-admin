"use client"

import { useId, useState, type FormEvent } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ChevronsUpDown, Plus, CircleAlertIcon, SquareLetterPIcon } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { toast } from "@/components/toast"
import { useRouter } from 'next/navigation'
import { useSessionStorage } from "@/hooks/use-storage"
import request from "@/lib/requests"
import { Park } from "@/lib/types"

export function ParkSwitcher() {
  const [ userParks, setUserParks ] = useSessionStorage("user-parks", [])
  const { isMobile } = useSidebar()
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})
  const router = useRouter()

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <SidebarMenuButton
              size="lg"
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
            >
            {/* <div className="flex data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"> */}
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <SquareLetterPIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight pl-2">
                <span className="truncate font-medium">{parkData.park_name}</span>
                {/* <span className="truncate text-xs">{activeTeam.plan}</span> */}
              </div>
              <ChevronsUpDown className="ml-auto" />
            {/* </div> */}
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
            align="start"
            side={isMobile ? "bottom" : "right"}
            sideOffset={4}
          >
            <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs text-muted-foreground">
                Parks
                </DropdownMenuLabel>
                {userParks.map((park: Park, index: number) => (
                <DropdownMenuItem
                    key={park.id}
                    onClick={() => {
                      setParkData(park)
                      router.push('/operations/dashboard')
                    }}
                    className="gap-2 p-2"
                >
                    <div className="flex size-6 items-center justify-center rounded-md border">
                    <SquareLetterPIcon className="size-3.5 shrink-0" />
                    </div>
                    {park.park_name}
                    <DropdownMenuShortcut>⌘{index + 1}</DropdownMenuShortcut>
                </DropdownMenuItem>
                ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
            <DropdownMenuGroup>
                <DropdownMenuItem render={
                  <AddParkDialog/>
                }/>
                
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}


export function AddParkDialog() {
  const [formData, setFormData] = useState({} as Record<string, any>)
  const [ userParks, setUserParks ] = useSessionStorage("user-parks", [])
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})
  const [ isLoading, setIsLoading ] = useState(false)
  const [setupError, setSetupError] = useState("")

  const router = useRouter()
  const [open, setOpen] = useState(false)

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
  }

  const handleSubmit = () => {
    setIsLoading(true)
    const params = {
      park_name: formData.park_name,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      country: formData.country || countries[0]?.label
    }
    request.post('/v1/parks', params).then((resp)=>{
        setParkData(resp)
        setUserParks([...userParks, resp])
        toast.success("Added new park")
        setIsLoading(false)
        setOpen(false)
        router.push('/operations/dashboard')
    }).catch((err)=>{
        setSetupError("Error with setup")
        setIsLoading(false)
    })
  }

  return (
    <div className="flex items-center justify-center">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger className="flex relative min-h-7 items-center text-xs/relaxed cursor-default focus:bg-accent focus:text-accent-foreground" render={<div className="gap-2 p-2"/>}>
          <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
            <Plus className="size-4" />
          </div>
          <div className="font-medium text-muted-foreground">
          Add Park
          </div>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Park Details</DialogTitle>
            <DialogDescription>
              Enter your park details here. Click save when you&apos;re
              done. Your park will be added immediately.
            </DialogDescription>
          </DialogHeader>
          {/* The form sits inside the portaled content so Save can submit it. */}
          <FieldGroup>
            <Field>
            <FieldLabel htmlFor="park-name">Park Name<span className="text-destructive">*</span></FieldLabel>
            <Input 
                id="park-name" 
                type="text" 
                placeholder="City Park" 
                onKeyDown={(e) => e.stopPropagation()}
                onChange={(e)=>{updateFormData('park_name', e.target.value)}}
                required
            />
            </Field>
            <Field>
            <FieldLabel htmlFor="street">Address<span className="text-destructive">*</span></FieldLabel>
            <Input 
                id="street" 
                type="text" 
                placeholder="123 Main St" 
                onKeyDown={(e) => e.stopPropagation()}
                onChange={(e)=>{updateFormData('address', e.target.value)}}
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
                    onKeyDown={(e) => e.stopPropagation()}
                    onChange={(e)=>{updateFormData('city', e.target.value)}}
                />
            </Field>
            <Field>
                <FieldLabel htmlFor="state">State</FieldLabel>
                <Input 
                    id="state" 
                    type="text" 
                    placeholder="" 
                    onKeyDown={(e) => e.stopPropagation()}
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
            {setupError && (
                <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertTitle>Error! Something went wrong</AlertTitle>
                    <AlertDescription>
                        Please try again. If the problem persists, contact support.
                    </AlertDescription>
                </Alert>
            )}
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Cancel
              </DialogClose>
              <Button onClick={handleSubmit}>Save changes</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
