"use client"

import { useState, useRef, Fragment, useEffect } from "react"
import { Badge } from "@/components/reui/badge"
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/reui/stepper"
import { SquareLetterPIcon, MapPin, CircleAlertIcon, CheckIcon, CreditCardIcon, LoaderCircleIcon, LandmarkIcon } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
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
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldSeparator,
  FieldError
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  ComboboxTrigger,
  ComboboxInput,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import { TimePicker } from "@/components/reui/time-picker"
import banks from "@/lib/banks.json"
import { usePark } from "@/hooks/use-park"
import request from "@/lib/requests"
import { Map, MapMarker, MarkerContent, MarkerPopup, MapControls, type MapRef } from "@/components/ui/map";
import { useSessionStorage } from "@/hooks/use-storage"


export function ParkSetup({ 
    open,
    onClose = ()=>{}
}:{
    open: boolean
    onClose?: Function
}) {
  const [currentStep, setCurrentStep] = useState(1)
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})
  const [currentParkData, setCurrentParkData] = useState<Record<string, any>>({
    minimum_reservation_period: 60,
    maximum_reservation_period: 0,
    total_capacity: 1,
    supported_vehicle_types: ["Car","Motorcycle"],
    unit_type: "hours"
  })
  const [ isLoading, setIsLoading ] = useState(false)
   const [park, getResource] = usePark()
  const [parkSaveError, setParkSaveError] = useState({} as {errTitle?: string, errMsg?: string})
  
  const handleSubmit = ()=>{
    console.log("currentParkData",currentParkData)
    const requiredFields = ["latitude","longitude"]
    const missingFields = requiredFields.filter((field)=>Boolean(!currentParkData[field]))
    if(missingFields.length){
      setParkSaveError({
        errTitle: "Missing required field",
        errMsg: missingFields.join(", ")
      })
      return
    }
    const reqData = {
      opening_time: currentParkData.opening_time,
      closing_time: currentParkData.closing_time,
      minimum_reservation_period: currentParkData.minimum_reservation_period || 60,
      maximum_reservation_period: currentParkData.maximum_reservation_period,
      total_capacity: currentParkData.total_capacity || 1,
      supported_vehicle_types: JSON.stringify(currentParkData.supported_vehicle_types || ["Car"]),
      rate: currentParkData.rate,
      unit_type: currentParkData.unit_type.toLowerCase(),
      overstay_penalty_rate: currentParkData.overstay_penalty_rate,
      overstay_penalty_unit_type: "minute",
      penalty_fee_limit: currentParkData.penalty_fee_limit,
      grace_period: currentParkData.grace_period,
      grace_period_unit_type: "minute",
      latitude: currentParkData.latitude,
      longitude: currentParkData.longitude,
      bank_name: currentParkData.bank_name,
      account_number: currentParkData.account_number
    }
    console.log("reqData", reqData)
    setIsLoading(true)
    request.put(`/v1/parks/${park.id}`, reqData)
    .then((resp)=>{
        setParkData(resp)
        setIsLoading(false)
        onClose()
    }).catch((err)=>{
        setParkSaveError({
            errTitle: "Failed to save",
            errMsg: typeof(err) === 'string'? err: "Something went wrong"
        })
        setIsLoading(false)
    })
  }

  return (
    <div className="flex items-center justify-center">
      <Dialog open={open}>
        <DialogTrigger render={<Button variant="outline" />}>
          Complete Park Setup
        </DialogTrigger>
        <DialogContent className="flex max-h-[calc(100vh-3rem)] w-full sm:max-w-[calc(100vw-3rem)] flex-col overflow-hidden p-0">
          <DialogHeader className="bg-background sticky top-0 z-10 border-b px-6 py-4">
            <DialogTitle>Complete Park Setup</DialogTitle>
            <DialogDescription>
              Specify park details
            </DialogDescription>
          </DialogHeader>
          <div className="me-0.5 flex-1 [scrollbar-width:thin] [scrollbar-color:rgb(120_120_120/0.4)_transparent] overflow-auto px-6">
            <SetupSteps currentStep={currentStep} setCurrentStep={setCurrentStep} setCurrentParkData={setCurrentParkData}/>
          </div>
          {parkSaveError?.errTitle && (
              <Alert variant="destructive" className="">
                <CircleAlertIcon />
                <AlertTitle>{parkSaveError?.errTitle}</AlertTitle>
                <AlertDescription>
                  {parkSaveError?.errMsg}
                </AlertDescription>
              </Alert>
            )}
          <DialogFooter className="bg-background border-t px-6 py-4">
            <DialogClose render={<Button variant="outline" disabled />} onClick={()=>onClose()}>
              Skip
            </DialogClose>
            {currentStep === steps.length && (
                <DialogClose render={<Button />} onClick={handleSubmit}>Complete Setup</DialogClose> 
            )}
            {/* <DialogClose render={<Button />}>Save changes</DialogClose> */}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}



const steps = [
  {
    title: "Parking Details",
    icon: (
      <SquareLetterPIcon  className="size-4" />
    ),
  },
  {
    title: "Location Details",
    icon: (
      <MapPin  className="size-4" />
    ),
  },
  {
    title: "Payout Info",
    icon: (
      <LandmarkIcon  className="size-4" />
    ),
  }
]

export function SetupSteps({
    currentStep, 
    setCurrentStep,
    setCurrentParkData
}:{
    currentStep: number, 
    setCurrentStep: (value: number) => void
    setCurrentParkData: (value: Record<string, any>) => void
}) {
//   const [currentStep, setCurrentStep] = useState(1)
  const anchor = useComboboxAnchor()
  const [currentLocationError, setCurrentLocationError] = useState({} as {errTitle?: string, errMsg?: string})
  const [draggableMarker, setDraggableMarker] = useState({
    lng: -73.98,
    lat: 40.75,
  });
  const mapRef = useRef<MapRef>(null);
  const [bankName, setBankName] = useState("")
  const [accountNumber, setAccountNumber] = useState("")
  const [accountName, setAccountName] = useState("")
  const [accountNameError, setAccountNameError] = useState("")
  const latitudeRef = useRef<HTMLInputElement>(null);
  const longitudeRef = useRef<HTMLInputElement>(null);

  const vehicleTypes = ["Car","Motorcycle","Bus"]

  const unitTypes = [
    { label: "Minute", value: "minute" },
    { label: "Hour", value: "hour" },
    { label: "Day", value: "day" },
  ]

  const updateCoordinates = (lngLat: {lng: number, lat: number})=>{
    setDraggableMarker({ lng: lngLat.lng, lat: lngLat.lat });
    if(latitudeRef.current){
        latitudeRef.current.value = lngLat.lat.toString()
    }
    if(longitudeRef.current){
        longitudeRef.current.value = lngLat.lng.toString()
    }
    setCurrentParkData((prev: Record<string, any>)=>{
        return {...prev, "longitude": lngLat.lng, "latitude": lngLat.lat}
    })
  }

  const useCurrentLocation = () => {
    // 1. Check if the browser even supports Geolocation
    if (!navigator.geolocation) {
      return;
    }

    // 2. Requesting current position automatically triggers the browser permission prompt
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // setAttendanceGeolocation({
        //   latitude: position.coords.latitude,
        //   longitude: position.coords.longitude
        // })
        if(latitudeRef.current){
          latitudeRef.current.value = position.coords.latitude.toString()
        }
        if(longitudeRef.current){
          longitudeRef.current.value = position.coords.longitude.toString()
        }
        setDraggableMarker({ lng: position.coords.longitude, lat: position.coords.latitude })
        setCurrentParkData((prev: Record<string, any>)=>{
            return {
                ...prev, 
                latitude: position.coords.latitude,
                longitude: position.coords.longitude
            }
        })
        mapRef.current?.flyTo({ center: [position.coords.longitude, position.coords.latitude], zoom: 15 });
        // setSettingsData({
        //   ...settingsData,
        //   latitude: position.coords.latitude,
        //   longitude: position.coords.longitude
        // })
        setCurrentLocationError({})
      },
      (error) => {
        let errorTitle = "Location Error.";
        let errorMessage = "An unknown error occurred.";
        
        // Handle explicit error codes
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorTitle = "Permission Denied"
            errorMessage = "User denied the request for Geolocation.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorTitle = "Position Unavailable"
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorTitle = "Timeout"
            errorMessage = "The request to get user location timed out.";
            break;
        }
        setCurrentLocationError({
          errTitle: errorTitle,
          errMsg: errorMessage
        })
      },
      {
        enableHighAccuracy: true, // Uses GPS if available on mobile devices
        timeout: 10000,           // Wait up to 10 seconds
        maximumAge: 0,            // Do not use cached location data
      }
    );
  };

  const updateParkData = (key: string, value: any)=>{
    if(key == "longitude"){
        setDraggableMarker((prev)=>{
            return {...prev, "lng": parseFloat(value || 0)}
        })
        const currentLat = parseFloat(latitudeRef.current?.value || "0")
        mapRef.current?.flyTo({ center: [value, currentLat], zoom: 15 });
    }
    if(key == "latitude"){
        setDraggableMarker((prev)=>{
            return {...prev, "lat": parseFloat(value || 0)}
        })
        const currentLng = parseFloat(longitudeRef.current?.value || "0")
        mapRef.current?.flyTo({ center: [currentLng, value], zoom: 15 });
    }
    if(["bank_name","account_number"].includes(key)){
        if(key === "bank_name"){
            value = value.name
            setBankName(value)
        } else {
            setAccountNumber(value)
        }
    }
    setCurrentParkData((prev: Record<string, any>)=>{
        return {...prev, [key]: value}
    })
  }

  const resolveBankAccount = ()=>{
    if(accountNumber.length < 10 || !bankName){
        return
    }
    const reqData = {
      bank_name: bankName,
      account_number: accountNumber
    }
    request.get(`/v1/payments/resolve-account`, reqData)
    .then((resp)=>{
        if(resp){
            setAccountNameError("")
            setAccountName(resp.account_name)
        }
    }).catch((err)=>{
        setAccountNameError("Could not resolve account number")
    })
  }

  useEffect(()=>{
    resolveBankAccount()
  }, [accountNumber, bankName])

  return (
    <Stepper
      value={currentStep}
      onValueChange={setCurrentStep}
      indicators={{
        completed: (
          <CheckIcon  className="size-3.5" />
        ),
        loading: (
          <LoaderCircleIcon  className="size-3.5 animate-spin" />
        ),
      }}
      className="w-full space-y-8"
    >
      <StepperNav className="gap-3">
        {steps.map((step, index) => (
          <StepperItem
            key={index}
            step={index + 1}
            className="relative flex-1 items-start"
          >
            <StepperTrigger className="flex grow flex-col items-start justify-center gap-2.5">
              <StepperIndicator className="data-[state=inactive]:border-border data-[state=inactive]:text-muted-foreground data-[state=completed]:bg-success size-8 border-2 data-[state=completed]:text-white data-[state=inactive]:bg-transparent">
                {step.icon}
              </StepperIndicator>
              <div className="flex flex-col items-start gap-1">
                <div className="text-muted-foreground text-[10px] font-semibold uppercase">
                  Step {index + 1}
                </div>
                <StepperTitle className="group-data-[state=inactive]/step:text-muted-foreground text-start text-base font-semibold">
                  {step.title}
                </StepperTitle>
                <div>
                  <Badge
                    size="sm"
                    variant="primary-light"
                    className="hidden group-data-[state=active]/step:inline-flex"
                  >
                    In Progress
                  </Badge>
                  <Badge
                    variant="success-light"
                    size="sm"
                    className="hidden group-data-[state=completed]/step:inline-flex"
                  >
                    Completed
                  </Badge>
                  <Badge
                    variant="secondary"
                    size="sm"
                    className="text-muted-foreground hidden group-data-[state=inactive]/step:inline-flex"
                  >
                    Pending
                  </Badge>
                </div>
              </div>
            </StepperTrigger>

            {steps.length > index + 1 && (
              <StepperSeparator className="group-data-[state=completed]/step:bg-success absolute inset-x-0 start-9 top-4 m-0 group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%-2rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none" />
            )}
          </StepperItem>
        ))}
      </StepperNav>

      <StepperPanel className="text-sm">
        <StepperContent
            key={"Park"}
            value={1}
            // className="flex items-center justify-center"
        >
            <FieldSet>
                <FieldGroup>
                    <div className="flex grid lg:grid-cols-3">
                        <div className="gap-4 mx-3">
                            <FieldSet>
                                <FieldLegend>Reservation</FieldLegend>
                                <FieldDescription>
                                    The park reservation details
                                </FieldDescription>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Total Capacity</FieldLabel>
                                    <Input 
                                        id="input-demo-number" 
                                        min={1} 
                                        type="number" 
                                        placeholder="1" 
                                        defaultValue={1}
                                        onChange={(e)=>updateParkData("total_capacity", e.target.value)}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Supported Vehicle Types</FieldLabel>
                                    <Combobox
                                        multiple
                                        autoHighlight
                                        items={vehicleTypes}
                                        defaultValue={[vehicleTypes[0], vehicleTypes[1]]}
                                        onValueChange={(value)=>updateParkData("supported_vehicle_types", value)}
                                    >
                                        <ComboboxChips ref={anchor}>
                                        <ComboboxValue>
                                            {(values) => (
                                            <Fragment>
                                                {values.map((value: string) => (
                                                <ComboboxChip key={value}>{value}</ComboboxChip>
                                                ))}
                                                <ComboboxChipsInput placeholder="Select vehicle types..." />
                                            </Fragment>
                                            )}
                                        </ComboboxValue>
                                        </ComboboxChips>
                                        <ComboboxContent anchor={anchor}>
                                        <ComboboxEmpty>No vehicle types found.</ComboboxEmpty>
                                        <ComboboxList>
                                            {(item) => (
                                            <ComboboxItem key={item} value={item}>
                                                {item}
                                            </ComboboxItem>
                                            )}
                                        </ComboboxList>
                                        </ComboboxContent>
                                    </Combobox>
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Parking Rate</FieldLabel>
                                    <InputGroup>
                                        <InputGroupAddon className="pr-2">
                                            <InputGroupText>₦</InputGroupText>
                                        </InputGroupAddon>
                                            <InputGroupInput
                                                placeholder="0.00"
                                                className="border-border border-x"
                                                onChange={(e)=>updateParkData("rate", e.target.value)}
                                            />
                                        <InputGroupAddon align="inline-end" className="pl-2">
                                            <InputGroupText>NGN</InputGroupText>
                                        </InputGroupAddon>
                                    </InputGroup>
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Parking Unit</FieldLabel>
                                    <Select 
                                        items={unitTypes} 
                                        defaultValue={unitTypes[1]}
                                        onValueChange={(value)=>updateParkData("unit_type", value)}
                                    >
                                        <SelectTrigger>
                                        <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent alignItemWithTrigger={false}>
                                        <SelectGroup>
                                            {unitTypes.map((item) => (
                                            <SelectItem key={item.value} value={item.value}>
                                                {item.label}
                                            </SelectItem>
                                            ))}
                                        </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </FieldSet>
                            <FieldSeparator/>
                        </div>

                        <div className="gap-2 mx-3">
                            <FieldSet>
                                <FieldLegend>Park Timing</FieldLegend>
                                <FieldDescription>
                                    All reservations validated with the park timing policy
                                </FieldDescription>
                                <Field>
                                    <FieldLabel id="opening-time-label" htmlFor="opening-time">
                                        Opening time
                                    </FieldLabel>
                                    <TimePicker
                                        id="standup-time"
                                        aria-labelledby="opening-time-label"
                                        aria-describedby="opening-time-description"
                                        onValueChange={(value)=>updateParkData("opening_time", value)}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel id="closing-time-label" htmlFor="closing-time">
                                        Closing time
                                    </FieldLabel>
                                    <TimePicker
                                        id="standup-time"
                                        aria-labelledby="closing-time-label"
                                        aria-describedby="closing-time-description"
                                        onValueChange={(value)=>updateParkData("closing_time", value)}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Minimum Reservation Period (Mins)</FieldLabel>
                                    <Input 
                                        id="input-demo-number" 
                                        min={1} type="number" 
                                        placeholder="1" 
                                        defaultValue={60}
                                        onChange={(e)=>updateParkData("minimum_reservation_period", e.target.value)}
                                    />
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Maximum Reservation Period (Mins)</FieldLabel>
                                    <Input 
                                        id="input-demo-number" 
                                        min={0} 
                                        type="number" 
                                        placeholder="1" 
                                        defaultValue={0}
                                        onChange={(e)=>updateParkData("maximum_reservation_period", e.target.value)}
                                    />
                                </Field>
                            </FieldSet>
                            <FieldSeparator/>
                        </div>
                        
                        <div className="gap-4 mx-3">
                            <FieldSet>
                                <FieldLegend>Overstay Penalty</FieldLegend>
                                <FieldDescription>
                                    The park policy for overstayed reservation
                                </FieldDescription>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Overstay Penalty Rate (Per Minute)</FieldLabel>
                                    <InputGroup>
                                        <InputGroupAddon className="pr-2">
                                            <InputGroupText>₦</InputGroupText>
                                        </InputGroupAddon>
                                            <InputGroupInput
                                                placeholder="0.00"
                                                className="border-border border-x"
                                                onChange={(e)=>updateParkData("overstay_penalty_rate", e.target.value)}
                                            />
                                        <InputGroupAddon align="inline-end" className="pl-2">
                                            <InputGroupText>NGN</InputGroupText>
                                        </InputGroupAddon>
                                    </InputGroup>
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Penalty Fee Limit</FieldLabel>
                                    <InputGroup>
                                        <InputGroupAddon className="pr-2">
                                            <InputGroupText>₦</InputGroupText>
                                        </InputGroupAddon>
                                            <InputGroupInput
                                                placeholder="0.00"
                                                className="border-border border-x"
                                                onChange={(e)=>updateParkData("penalty_fee_limit", e.target.value)}
                                            />
                                        <InputGroupAddon align="inline-end" className="pl-2">
                                            <InputGroupText>NGN</InputGroupText>
                                        </InputGroupAddon>
                                    </InputGroup>
                                </Field>
                                <Field>
                                    <FieldLabel htmlFor="input-demo-number">Grace Period (In Minutes)</FieldLabel>
                                    <Input 
                                        id="input-demo-number" 
                                        min={0} 
                                        type="number" 
                                        placeholder="0" 
                                        defaultValue={0} 
                                        onChange={(e)=>updateParkData("grace_period", e.target.value)}
                                    />
                                </Field>
                            </FieldSet>
                            <FieldSeparator/>
                        </div>
                    </div>
                </FieldGroup>
            </FieldSet>
        </StepperContent>
        <StepperContent
            key={"Location"}
            value={2}
            // className="flex items-center justify-center"
        >
            <FieldSet>
                <FieldGroup>
                    <div className="flex grid lg:grid-cols-3">
                        <div>
                            <Field className="col-span-1">
                                <FieldLabel htmlFor="geolocation">Park Geolocation</FieldLabel>
                                <Button variant="outline" onClick={useCurrentLocation}>Use current location</Button>
                                {currentLocationError?.errTitle && (
                                <Alert variant="destructive" className="">
                                    <CircleAlertIcon />
                                    <AlertTitle>{currentLocationError?.errTitle}</AlertTitle>
                                    <AlertDescription>
                                    {currentLocationError?.errMsg}
                                    </AlertDescription>
                                </Alert>
                                )}
                            </Field>
                            <Field className="my-2">
                                <FieldLabel htmlFor="latitude">Latitude<span className="text-destructive">*</span></FieldLabel>
                                <Input 
                                    id="latitude" 
                                    type="number"
                                    ref={latitudeRef}
                                    //defaultValue={settingsData?.latitude || 0} 
                                    //onKeyDown={(e) => e.stopPropagation()}
                                    onChange={(e)=>updateParkData("latitude", e.target.value)}
                                />
                            </Field>
                            <Field className="my-2">
                                <FieldLabel htmlFor="longitude">Longitude<span className="text-destructive">*</span></FieldLabel>
                                <Input 
                                    id="longitude" 
                                    type="number"
                                    ref={longitudeRef}
                                    //defaultValue={settingsData?.longitude || 0} 
                                    //onKeyDown={(e) => e.stopPropagation()}
                                    onChange={(e)=>updateParkData("longitude", e.target.value)}
                                />
                            </Field>
                        </div>
                        <div className="lg:col-span-2 mx-8 min-h-30vh">
                            <Map ref={mapRef} center={[draggableMarker.lng, draggableMarker.lat]} zoom={15} attributionControl={false}>
                                <MapControls
                                    position="top-right"
                                    showZoom
                                    showLocate
                                    showFullscreen
                                />
                                <MapMarker
                                    draggable
                                    longitude={draggableMarker.lng}
                                    latitude={draggableMarker.lat}
                                    onDrag={(lngLat) => {
                                        // setDraggableMarker({ lng: lngLat.lng, lat: lngLat.lat });
                                        updateCoordinates(lngLat)
                                    }}
                                >
                                <MarkerContent>
                                    <div className="cursor-move">
                                    <MapPin
                                        className="fill-black stroke-white dark:fill-white"
                                        size={28}
                                    />
                                    </div>
                                </MarkerContent>
                                <MarkerPopup>
                                    <div className="space-y-1">
                                    <p className="text-foreground font-medium">Coordinates</p>
                                    <p className="text-muted-foreground text-xs tabular-nums">
                                        {draggableMarker.lat.toFixed(4)},{" "}
                                        {draggableMarker.lng.toFixed(4)}
                                    </p>
                                    </div>
                                </MarkerPopup>
                                </MapMarker>
                            </Map>
                        </div>
                    </div>
                </FieldGroup>
            </FieldSet>
        </StepperContent>
        <StepperContent
            key={"Payment"}
            value={3}
            // className="flex items-center justify-center"
        >
            <FieldSet>
                <FieldGroup>
                    <div className="flex grid lg:grid-cols-3">
                        <div className="gap-2 mx-3">
                            <Field className="m-2">
                                <FieldLabel htmlFor="input-demo-number">Payout Bank Name</FieldLabel>
                                <Combobox
                                    items={banks}
                                    //defaultValue={banks[0]}
                                    itemToStringValue={(item: (typeof banks)[number]) => item.name}
                                    onValueChange={(value)=>updateParkData("bank_name", value)}
                                >
                                    <ComboboxTrigger
                                    render={
                                        <Button variant="outline" className="justify-between font-normal" />
                                    }
                                    >
                                    <ComboboxValue>
                                        {(item: (typeof banks)[number]) => (
                                        <>
                                        {item?.name? (
                                            <span className="flex items-center gap-2">
                                                <img
                                                src={`${item?.logo.toLowerCase()}`}
                                                alt=""
                                                width={16}
                                                height={16}
                                                className="rounded-xs"
                                                />
                                                <span>{item?.name}</span>
                                            </span>
                                        ):(
                                            <span>Select a bank</span>
                                        )}
                                            
                                        </>
                                        )}
                                    </ComboboxValue>
                                    </ComboboxTrigger>
                                    <ComboboxContent className="max-w-(--anchor-width) min-w-(--anchor-width)">
                                    <ComboboxInput 
                                        showTrigger={false} 
                                        placeholder="Search"
                                    />
                                    <ComboboxEmpty>No banks found.</ComboboxEmpty>
                                    <ComboboxList>
                                        {(item) => (
                                        <ComboboxItem key={item.code} value={item}>
                                            <img
                                            src={`${item?.logo.toLowerCase()}`}
                                            alt=""
                                            width={16}
                                            height={12}
                                            className="rounded-xs"
                                            />
                                            {item?.name}
                                        </ComboboxItem>
                                        )}
                                    </ComboboxList>
                                    </ComboboxContent>
                                </Combobox>
                            </Field>
                            <Field className="m-2">
                                <FieldLabel htmlFor="input-demo-number">Payout Account Number</FieldLabel>
                                <Input 
                                    id="input-demo-number"
                                    aria-invalid={Boolean(accountNameError)}
                                    onChange={(e)=>updateParkData("account_number", e.target.value)}
                                />
                                <FieldError>{accountNameError}</FieldError>
                            </Field>
                            <Field className="m-2">
                                <FieldLabel htmlFor="input-demo-number">Payout Account Name</FieldLabel>
                                <Input id="input-demo-number" disabled value={accountName} />
                            </Field>
                        </div>
                    </div>
                </FieldGroup>
            </FieldSet>
        </StepperContent>
      </StepperPanel>

      <div className="flex items-center justify-between gap-2.5">
        <Button
          variant="outline"
          onClick={() => setCurrentStep(currentStep - 1)}
          disabled={currentStep === 1}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          onClick={() => setCurrentStep(currentStep + 1)}
          disabled={currentStep === steps.length}
        >
          Next
        </Button>
      </div>
    </Stepper>
  )
}
