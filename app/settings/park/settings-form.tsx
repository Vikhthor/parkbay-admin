"use client"

import { useState, useRef, useEffect, Fragment } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldTitle,
  FieldSet,
  FieldLegend
} from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { SquareLetterPIcon } from "lucide-react"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/reui/alert"
import { toast } from "@/components/toast"
import { TimePicker } from "@/components/reui/time-picker"
import { cn } from "cn"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  ComboboxSeparator,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Map, MapMarker, MarkerContent, MarkerPopup, MapControls, type MapRef } from "@/components/ui/map";
import { Spinner } from "@/components/ui/spinner"
import { 
    MapPin, 
    CircleAlertIcon, 
    ImageIcon, 
    UploadIcon, 
    XIcon, 
    ZoomInIcon,
    CctvIcon,
    ShieldCheckIcon,
    WifiIcon,
    AccessibilityIcon,
    EvChargerIcon,
    ShoppingCartIcon,
    WrenchOffIcon
} from 'lucide-react'
import { UserImageUpload } from "@/components/user-image-upload"
import { useSessionStorage } from "@/hooks/use-storage"
import request from "@/lib/requests"
import { formatBytes, FileMetadata, useFileUpload, type FileWithPreview, getFileURL } from "@/hooks/use-file-upload"

type EmptyAmenityOption = {
  type: "none"
  id: "no-amenity"
  label: string
  searchText: string
}
type AmenityOption = {
  type: "amenity"
  id: string
  value: string
  label: string
  searchText: string
}

type AmenitySelectionItem = EmptyAmenityOption | AmenityOption

type FileData = {
    id: string,
    file_name: string,
    file_size: number,
    file_type: string,
    file_url: string
}

export function ParkSettings() {
  const [ parkData, setParkData ] = useSessionStorage("park-data", {})
  const [currentParkData, setCurrentParkData] = useState<Record<string, any>>(parkData)
  const [ brandIcon, setBrandIcon] = useState<FileWithPreview | null>(null)
  const [ isLoading, setIsLoading ] = useState(false)
  const [parkSaveError, setParkSaveError] = useState({} as {errTitle?: string, errMsg?: string})
  const [currentImages, setCurrentImages] = useState<FileWithPreview[]>([])
  const anchor = useComboboxAnchor()
  const amenityAnchor = useComboboxAnchor()
  const [currentLocationError, setCurrentLocationError] = useState({} as {errTitle?: string, errMsg?: string})
  const [draggableMarker, setDraggableMarker] = useState({
    lng: parkData.longitude || 0,
    lat: parkData.latitude || 0,
  });
  const mapRef = useRef<MapRef>(null);
  const latitudeRef = useRef<HTMLInputElement>(null);
  const longitudeRef = useRef<HTMLInputElement>(null);

  const countries = [
    { value: "ng", label: "Nigeria", flag: "\u{1F1F3}\u{1F1EC}" },
    { value: "us", label: "United States", flag: "\u{1F1FA}\u{1F1F8}" },
    { value: "gb", label: "United Kingdom", flag: "\u{1F1EC}\u{1F1E7}" },
    { value: "de", label: "Germany", flag: "\u{1F1E9}\u{1F1EA}" },
    { value: "fr", label: "France", flag: "\u{1F1EB}\u{1F1F7}" },
    { value: "jp", label: "Japan", flag: "\u{1F1EF}\u{1F1F5}" },
    { value: "au", label: "Australia", flag: "\u{1F1E6}\u{1F1FA}" },
  ]
  let defaultCountry = countries[0]
  if(parkData.country){
    const parkCountry = countries.filter((country)=> country.label === parkData.country)
    if(parkCountry[0]){
        defaultCountry = parkCountry[0]
    }
  }

  const vehicleTypes = ["Car","Motorcycle","Bus"]
  let selectedVehicleTypes: string[] = []
  if(parkData.supported_vehicle_types){
    const parkVehicleTypes = JSON.parse(parkData.supported_vehicle_types)
    selectedVehicleTypes = vehicleTypes.filter((vehicleType)=>{
        return parkVehicleTypes.includes(vehicleType)
    })
  }

  let defaultImages: FileMetadata[] = []
  if(parkData.images?.length){
    defaultImages = parkData.images?.map((fileData: FileData)=>{
        return {
            id: fileData.id,
            name: fileData.file_name,
            size: fileData.file_size,
            type: fileData.file_type,
            url: getFileURL(fileData.file_name)
        }
    })
  }

  const unitTypes = [
    { label: "Minute", value: "minute" },
    { label: "Hour", value: "hour" },
    { label: "Day", value: "day" },
  ]

  const noAmenityOption: EmptyAmenityOption = {
    type: "none",
    id: "no-amenity",
    label: "No amenity",
    searchText: "No amenity clear amenity remove amenity empty",
  }

  const amenityOptions: AmenityOption[] = [
    {
        type: "amenity",
        id: "surveillance",
        value: 'CCTV surveillance',
        label: 'CCTV surveillance',
        searchText: "CCTV surveillance",
    },
    {
        type: "amenity",
        id: "security",
        value: "24/7 Security",
        label: "24/7 Security",
        searchText: "24/7 Security",
    },
    {
        type: "amenity",
        id: "accessibility",
        value: "Accessibility Parking",
        label: "Accessibility Parking",
        searchText: "Accessibility Parking",
    },
    {
        type: "amenity",
        id: "ev",
        value: "EV Charging",
        label: "EV Charging",
        searchText: "EV Charging",
    },
    {
        type: "amenity",
        id: "wifi",
        value: "Wifi",
        label: "Wifi",
        searchText: "Wifi internet",
    },
    {
        type: "amenity",
        id: "marketplace",
        value: "Marketplace",
        label: "Marketplace",
        searchText: "Marketplace shopping",
    },
    ] as const
    const amenitySelectionOptions: AmenitySelectionItem[] = [noAmenityOption, ...amenityOptions]

  function AmenityMark({amenity}: { amenity: AmenityOption }) {
    const className = cn("size-4 shrink-0")
    switch (amenity.label) {
        case 'CCTV surveillance':
        return (
            <CctvIcon  className={className} />
        )
        case '24/7 Security':
        return (
            <ShieldCheckIcon  className={className} />
        )
        case 'Accessibility Parking':
        return (
            <AccessibilityIcon  className={className} />
        )
        case 'EV Charging':
        return (
            <EvChargerIcon  className={className} />
        )
        case 'Wifi':
        return (
            <WifiIcon  className={className} />
        )
        case 'Marketplace':
        return (
            <ShoppingCartIcon  className={className} />
        )
        case 'Amenity':
        default:
        return (
            <WrenchOffIcon  className={className} />
        )
    }
  }

  function EmptyAmenityGlyph({ className }: { className?: string }) {
    return (
        <WrenchOffIcon  className={cn('size-4 shrink-0', className)} />
    )
  }

  function AmenityTriggerLabel({
    value,
    placeholder,
  }: {
    value: AmenitySelectionItem | null
    placeholder: string
  }) {
    if (!value) {
        return <span className="text-muted-foreground truncate">{placeholder}</span>
    }
    if (value.type === "none") {
        return (
        <span className="flex min-w-0 items-center gap-2">
            <EmptyAmenityGlyph className="text-muted-foreground" />
            <span className="truncate">{value.label}</span>
        </span>
        )
    }
    return (
        <span className="flex min-w-0 items-center gap-2">
        <AmenityMark amenity={value} />
        <span className="truncate">{value.label}</span>
        </span>
    )
  }

  // let selectedAmenity: AmenityOption[] | EmptyAmenityOption[] = [noAmenityOption]
  let selectedAmenity: AmenityOption[] = []
  if(parkData.amenities){
    const parkAmenities = JSON.parse(parkData.amenities)
    selectedAmenity = amenityOptions.filter((amenity)=>{
        return parkAmenities.includes(amenity.label)
    })
  }

  function AmenityOptionRow({ option }: { option: AmenitySelectionItem }) {
    if (option.type === "none") {
        return (
        <span className="flex min-w-0 items-center gap-2">
            <EmptyAmenityGlyph className="text-muted-foreground" />
            <span className="truncate">{option.label}</span>
        </span>
        )
    }
    return (
        <span className="flex min-w-0 items-center gap-2">
        <AmenityMark amenity={option} />
        <span className="truncate">{option.label}</span>
        </span>
    )
  }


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
    if(key === "amenities"){
        value = value.map((amenity: AmenityOption)=>{
            return amenity.value
        })
    }
    setCurrentParkData((prev: Record<string, any>)=>{
        return {...prev, [key]: value}
    })
  }

  const handleAttachment = (parkId: string)=>{
    let uploadFiles: FileWithPreview[] = []
    let removeFiles: string[] = []
    const existingFiles = parkData.images?.map((file: FileData)=> file.id)
    const currentFiles = currentImages.map((file)=>file.id)
    currentImages.map((file)=>{
        if(!existingFiles?.includes(file.id)){
            uploadFiles.push(file)
        }
    })
    parkData.images?.map((file: FileData)=>{
        if(!currentFiles.includes(file.id)){
            removeFiles.push(file.id)
        }
    })

    if(brandIcon && brandIcon.preview){
      fetch(brandIcon.preview).then(
        (r) => r.blob()
      ).then((blob)=> uploadAttachment(parkId, blob, "brand_icon"));
    }

    uploadFiles.map((file)=>{
        if(file && file.preview){
            fetch(file.preview).then(
                (r) => r.blob()
            ).then((blob)=> uploadAttachment(parkId, blob, "images"));
        }
    })

    removeFiles.map((file_id)=>{
        setIsLoading(true)
        request.delete(`/v1/files/${file_id}`)
        .then((resp)=>{
            setIsLoading(false)
        }).catch((err)=>{
            toast.error("Failed to delete attachment", {
                description:  err || "Something went wrong",
            })
            setIsLoading(false)
        })
    })
  }

  const uploadAttachment = (parkId: string, blob: Blob | File, field: string)=>{
    setIsLoading(true)
    const params = new FormData();
    params.append(field, blob, `${field}.jpg`);
    const headers = {
      'Content-Type': 'multipart/form-data'
    }
    request.put(`/v1/parks/upload-image/${parkId}`, params, headers)
    .then((resp)=>{
        setIsLoading(false)
    }).catch((err)=>{
      setParkSaveError({
        errTitle: "Failed to upload image",
        errMsg: typeof(err) === 'string'? err: "Something went wrong"
      })
      setIsLoading(false)
    })
  }

  const getParkData = ()=>{
    setIsLoading(true)
    request.get(`/v1/parks/${parkData.id}`)
    .then((resp)=>{
        setParkData(resp)
        setIsLoading(false)
    }).catch((err)=>{
        console.log(typeof(err) === 'string'? err: "Something went wrong")
        setIsLoading(false)
    })
  }

  useEffect(()=>{
    getParkData()
  },[])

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
    let supported_vehicle_types = currentParkData.supported_vehicle_types || ["Car"]
    if(typeof(supported_vehicle_types) !== 'string'){
        supported_vehicle_types = JSON.stringify(supported_vehicle_types)
    }
    let supported_amenities = currentParkData.amenities || []
    if(typeof(supported_amenities) !== 'string'){
        supported_amenities = JSON.stringify(supported_amenities)
    }
    const reqData = {
      park_name: currentParkData.park_name,
      address: currentParkData.address,
      city: currentParkData.city,
      state: currentParkData.state,
      description: currentParkData.description,
      amenities: supported_amenities,
      is_active: currentParkData.is_active,
      opening_time: currentParkData.opening_time,
      closing_time: currentParkData.closing_time,
      minimum_reservation_period: currentParkData.minimum_reservation_period || 1,
      maximum_reservation_period: currentParkData.maximum_reservation_period,
      total_capacity: currentParkData.total_capacity || 1,
      supported_vehicle_types: supported_vehicle_types,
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
    request.put(`/v1/parks/${parkData.id}`, reqData)
    .then((resp)=>{
        if(currentImages.length){
            handleAttachment(parkData.id)
        }
        getParkData()
        setParkSaveError({})
        toast.success("Park saved successfully")
        setIsLoading(false)
    }).catch((err)=>{
        setParkSaveError({
            errTitle: "Failed to save",
            errMsg: typeof(err) === 'string'? err: "Something went wrong"
        })
        setIsLoading(false)
    })
  }

  return (
    <div className="mx-auto w-full max-w-lg">
        <FieldGroup>
        <FieldSet>
            <FieldLegend>Park Details</FieldLegend>
            <FieldDescription>
              Your park profile information
            </FieldDescription>
            <FieldGroup>
                <UserImageUpload 
                    defaultAvatar={getFileURL(parkData.brand_icon?.file_name)} 
                    onFileChange={setBrandIcon}
                    imageName="Park logo"
                    previewIcon={(<SquareLetterPIcon className="text-muted-foreground size-6"/>)}
                />
                <Field orientation="responsive">
                    <FieldContent>
                        <FieldLabel htmlFor="settings-name">
                            Park Name <span className="text-destructive">*</span>
                        </FieldLabel>
                        <FieldDescription>This is your public display park name.</FieldDescription>
                    </FieldContent>
                    <Input 
                        id="settings-name" 
                        defaultValue={parkData.park_name} 
                        onChange={(e)=>{updateParkData('park_name', e.target.value)}}
                        size={40}
                    />
                </Field>
                <Field>
                <FieldLabel htmlFor="settings-slug">Address<span className="text-destructive">*</span></FieldLabel>
                    <Input 
                        id="settings-slug" 
                        defaultValue={parkData.address}
                        onChange={(e)=>{updateParkData('address', e.target.value)}}
                    />
                </Field>
                <Field orientation="responsive">
                    <FieldLabel htmlFor="city">City<span className="text-destructive">*</span></FieldLabel>
                    <Input 
                        id="city" 
                        type="text" 
                        placeholder="" 
                        defaultValue={parkData.city}
                        size={40}
                        onChange={(e)=>{updateParkData('city', e.target.value)}}
                    />
                </Field>
                <Field orientation="responsive">
                    <FieldLabel htmlFor="state">State<span className="text-destructive">*</span></FieldLabel>
                    <Input 
                        id="state" 
                        type="text" 
                        placeholder="" 
                        defaultValue={parkData.state}
                        size={40}
                        onChange={(e)=>{updateParkData('state', e.target.value)}}
                    />
                </Field>
                <Field  orientation="responsive">
                    <FieldLabel htmlFor="street">Country<span className="text-destructive">*</span></FieldLabel>
                    <Select 
                        defaultValue={defaultCountry} 
                        items={countries}
                        onValueChange={(value)=>updateParkData("country", value)}
                    >
                        <SelectTrigger size="default">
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
                <Field>
                    <div className="flex items-center justify-between">
                        <FieldLabel htmlFor="settings-bio">Description</FieldLabel>
                        <span className="text-muted-foreground text-xs">24/160</span>
                    </div>
                    <Textarea
                        id="settings-bio"
                        defaultValue={parkData.description}
                        className="min-h-[80px]"
                        onChange={(e)=>updateParkData("description", e.target.value)}
                    />
                    <FieldDescription>
                        Brief description for your park.
                    </FieldDescription>
                </Field>
                <Field>
                    <FieldLabel htmlFor="amenities">Amenities</FieldLabel>
                    <Combobox
                        multiple
                        items={amenitySelectionOptions}
                        defaultValue={selectedAmenity}
                        onValueChange={(value)=>updateParkData("amenities", value)}
                        itemToStringValue={(item: AmenitySelectionItem) => item.searchText}
                        autoHighlight
                    >
                        <ComboboxChips
                            ref={amenityAnchor}
                            className="has-data-[slot=combobox-chip]:pl-1"
                        >
                        <ComboboxValue placeholder="Select team">
                            {(selectedAmenities: AmenitySelectionItem[]) => (
                                <Fragment>
                                    {selectedAmenities.map((selectedAmenity) => (
                                        <ComboboxChip
                                            key={selectedAmenity.id}
                                            showRemove={true}
                                            className="rounded-full gap-1.5"
                                        >
                                        <AmenityTriggerLabel
                                            value={selectedAmenity}
                                            placeholder="Select team"
                                        />
                                        </ComboboxChip>
                                    ))}
                                    <ComboboxChipsInput placeholder="Add amenities..." />
                                </Fragment>
                            )}
                        </ComboboxValue>
                        </ComboboxChips>
                        <ComboboxContent 
                            anchor={amenityAnchor}
                            className="max-w-(--anchor-width) min-w-(--anchor-width)"
                        >
                        <ComboboxEmpty>No amenities found.</ComboboxEmpty>
                        <ComboboxList>
                            {amenityOptions.map((item) => (
                            <ComboboxItem key={item.id} value={item}>
                                <AmenityOptionRow option={item} />
                            </ComboboxItem>
                            ))}
                        </ComboboxList>
                        </ComboboxContent>
                    </Combobox>
                </Field>
                <Field orientation="horizontal">
                <FieldContent>
                    <FieldTitle>Active</FieldTitle>
                    <FieldDescription>
                        Activate park for reservations.
                    </FieldDescription>
                </FieldContent>
                <Switch 
                    id="is_active"
                    defaultChecked={parkData.is_active}
                    onCheckedChange={(checked)=>updateParkData("is_active", checked)}
                />
                </Field>
                <GalleryUpload
                    defaultFiles={defaultImages}
                    onFilesChange={setCurrentImages}
                />
                {/* <Field orientation="horizontal">
                <FieldContent>
                    <FieldTitle>Email Notifications</FieldTitle>
                    <FieldDescription>
                    Receive emails about account activity.
                    </FieldDescription>
                </FieldContent>
                <Switch id="settings-email-notif" defaultChecked />
                </Field>
                <Field orientation="horizontal">
                <FieldContent>
                    <FieldTitle>Marketing Emails</FieldTitle>
                    <FieldDescription>
                    Receive emails about new features and tips.
                    </FieldDescription>
                </FieldContent>
                <Switch id="settings-marketing" />
                </Field>
                <FieldSeparator />
                <Field orientation="horizontal">
                <Checkbox id="settings-terms" />
                <FieldContent>
                    <FieldTitle>Terms of Service</FieldTitle>
                    <FieldDescription>
                    I agree to the <a href="#">Terms of Service</a> and{" "}
                    <a href="#">Privacy Policy</a>.
                    </FieldDescription>
                </FieldContent>
                </Field> */}
            </FieldGroup>
        </FieldSet>
      <FieldSeparator />
      <FieldSet>
            <FieldLegend>Park Timing</FieldLegend>
            <FieldDescription>
                All reservations validated with the park timing policy
            </FieldDescription>
            <Field orientation="responsive">
                <FieldLabel id="opening-time-label" htmlFor="opening-time">
                    Opening time
                </FieldLabel>
                <TimePicker
                    id="standup-time"
                    aria-labelledby="opening-time-label"
                    aria-describedby="opening-time-description"
                    defaultValue={parkData.opening_time}
                    onValueChange={(value)=>updateParkData("opening_time", value)}
                />
            </Field>
            <Field orientation="responsive">
                <FieldLabel id="closing-time-label" htmlFor="closing-time">
                    Closing time
                </FieldLabel>
                <TimePicker
                    id="standup-time"
                    aria-labelledby="closing-time-label"
                    aria-describedby="closing-time-description"
                    defaultValue={parkData.closing_time}
                    onValueChange={(value)=>updateParkData("closing_time", value)}
                />
            </Field>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Minimum Reservation Period</FieldLabel>
                <Input 
                    id="input-demo-number" 
                    min={1} type="number" 
                    placeholder="1" 
                    defaultValue={parkData.minimum_reservation_period}
                    onChange={(e)=>updateParkData("minimum_reservation_period", e.target.value)}
                />
            </Field>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Maximum Reservation Period</FieldLabel>
                <Input 
                    id="input-demo-number" 
                    min={0} 
                    type="number" 
                    placeholder="1" 
                    defaultValue={parkData.maximum_reservation_period}
                    onChange={(e)=>updateParkData("maximum_reservation_period", e.target.value)}
                />
            </Field>
        </FieldSet>
        <FieldSeparator/>
        <FieldSet>
            <FieldLegend>Reservation</FieldLegend>
            <FieldDescription>
                The park reservation details
            </FieldDescription>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Total Capacity</FieldLabel>
                <Input 
                    id="input-demo-number" 
                    min={1} 
                    type="number" 
                    placeholder="1" 
                    defaultValue={parkData.total_capacity}
                    onChange={(e)=>updateParkData("total_capacity", e.target.value)}
                />
            </Field>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Supported Vehicle Types</FieldLabel>
                <Combobox
                    multiple
                    autoHighlight
                    items={vehicleTypes}
                    defaultValue={selectedVehicleTypes}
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
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Parking Rate</FieldLabel>
                <InputGroup>
                    <InputGroupAddon className="pr-2">
                        <InputGroupText>₦</InputGroupText>
                    </InputGroupAddon>
                        <InputGroupInput
                            placeholder="0.00"
                            className="border-border border-x"
                            defaultValue={parkData.rate}
                            onChange={(e)=>updateParkData("rate", e.target.value)}
                        />
                    <InputGroupAddon align="inline-end" className="pl-2">
                        <InputGroupText>NGN</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
            </Field>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Parking Unit</FieldLabel>
                <Select 
                    items={unitTypes} 
                    defaultValue={parkData.unit_type}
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
        <FieldSet>
            <FieldLegend>Overstay Penalty</FieldLegend>
            <FieldDescription>
                The park policy for overstayed reservation
            </FieldDescription>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Overstay Penalty Rate (Per Minute)</FieldLabel>
                <InputGroup>
                    <InputGroupAddon className="pr-2">
                        <InputGroupText>₦</InputGroupText>
                    </InputGroupAddon>
                        <InputGroupInput
                            placeholder="0.00"
                            className="border-border border-x"
                            defaultValue={parkData.overstay_penalty_rate}
                            onChange={(e)=>updateParkData("overstay_penalty_rate", e.target.value)}
                        />
                    <InputGroupAddon align="inline-end" className="pl-2">
                        <InputGroupText>NGN</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
            </Field>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Penalty Fee Limit</FieldLabel>
                <InputGroup>
                    <InputGroupAddon className="pr-2">
                        <InputGroupText>₦</InputGroupText>
                    </InputGroupAddon>
                        <InputGroupInput
                            placeholder="0.00"
                            className="border-border border-x"
                            defaultValue={parkData.penalty_fee_limit}
                            onChange={(e)=>updateParkData("penalty_fee_limit", e.target.value)}
                        />
                    <InputGroupAddon align="inline-end" className="pl-2">
                        <InputGroupText>NGN</InputGroupText>
                    </InputGroupAddon>
                </InputGroup>
            </Field>
            <Field orientation="responsive">
                <FieldLabel htmlFor="input-demo-number">Grace Period (In Minutes)</FieldLabel>
                <Input 
                    id="input-demo-number" 
                    min={0} 
                    type="number" 
                    placeholder="0" 
                    defaultValue={parkData.grace_period} 
                    onChange={(e)=>updateParkData("grace_period", e.target.value)}
                />
            </Field>
        </FieldSet>
        <FieldSeparator/>
        <FieldSet>
            <Field>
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
            <Field  orientation="responsive">
                <FieldLabel htmlFor="latitude">Latitude<span className="text-destructive">*</span></FieldLabel>
                <Input 
                    id="latitude" 
                    type="number"
                    ref={latitudeRef}
                    defaultValue={parkData.latitude} 
                    //onKeyDown={(e) => e.stopPropagation()}
                    onChange={(e)=>updateParkData("latitude", e.target.value)}
                />
            </Field>
            <Field  orientation="responsive">
                <FieldLabel htmlFor="longitude">Longitude<span className="text-destructive">*</span></FieldLabel>
                <Input 
                    id="longitude" 
                    type="number"
                    ref={longitudeRef}
                    defaultValue={parkData.longitude} 
                    //onKeyDown={(e) => e.stopPropagation()}
                    onChange={(e)=>updateParkData("longitude", e.target.value)}
                />
            </Field>
            <Map ref={mapRef} center={[draggableMarker.lng, draggableMarker.lat]} zoom={15} attributionControl={false} className="h-full w-full">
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
        </FieldSet>
        <FieldSeparator/>
      </FieldGroup>
      {parkSaveError?.errTitle && (
            <Alert variant="destructive" className="">
            <CircleAlertIcon />
            <AlertTitle>{parkSaveError?.errTitle}</AlertTitle>
            <AlertDescription>
                {parkSaveError?.errMsg}
            </AlertDescription>
            </Alert>
        )}
      <Button className="w-full" onClick={handleSubmit}>Save Changes</Button>
    </div>
  )
}



interface GalleryUploadProps {
  maxFiles?: number
  maxSize?: number
  accept?: string
  multiple?: boolean
  className?: string
  onFilesChange?: (files: FileWithPreview[]) => void
  defaultFiles: FileMetadata[]
}

export function GalleryUpload({
  maxFiles = 10,
  maxSize = 5 * 1024 * 1024, // 5MB
  accept = "image/*",
  multiple = true,
  className,
  onFilesChange,
  defaultFiles = []
}: GalleryUploadProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>(
    {}
  )
  const [isPreviewLoading, setIsPreviewLoading] = useState(false)

  // Create default images using FileMetadata type
  // Convert default files to FileUploadItem format
  const defaultImages: FileWithPreview[] = defaultFiles.map((file) => ({
    id: file.id,
    file: {
      name: file.name,
      size: file.size,
      type: file.type,
    } as File,
    preview: file.url,
    progress: 100,
    status: "completed" as const,
  }))

//   const defaultImages: FileMetadata[] = [
//     {
//       id: "default-1",
//       name: "avatar-1.png",
//       size: 44608,
//       type: "image/png",
//       url: "https://picsum.photos/1000/800?random=1",
//     },
//     {
//       id: "default-2",
//       name: "avatar-2.png",
//       size: 42144,
//       type: "image/png",
//       url: "https://picsum.photos/1000/800?random=2",
//     },
//     {
//       id: "default-3",
//       name: "avatar-2.png",
//       size: 42144,
//       type: "image/png",
//       url: "https://picsum.photos/1000/800?random=3",
//     },
//   ]

  const [
    { files, isDragging, errors },
    {
      removeFile,
      clearFiles,
      handleDragEnter,
      handleDragLeave,
      handleDragOver,
      handleDrop,
      openFileDialog,
      getInputProps,
    },
  ] = useFileUpload({
    maxFiles,
    maxSize,
    accept,
    multiple,
    initialFiles: defaultFiles,
    onFilesChange,
  })

  const isImage = (file: File | FileMetadata) => {
    const type = file instanceof File ? file.type : file.type
    return type.startsWith("image/")
  }

  return (
    <div className={cn("w-full max-w-4xl", className)}>
      {/* Upload Area */}
      <div
        className={cn(
          "relative rounded-lg border border-dashed p-8 text-center transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input {...getInputProps()} className="sr-only" />

        <div className="flex flex-col items-center gap-4">
          <div
            className={cn(
              "flex h-16 w-16 items-center justify-center rounded-full",
              isDragging ? "bg-primary/10" : "bg-muted"
            )}
          >
            <ImageIcon  className="cn(
                'h-5 w-5',
                isDragging ? 'text-primary' : 'text-muted-foreground'
              )" />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">Upload images to gallery</h3>
            <p className="text-muted-foreground text-sm">
              Drag and drop images here or click to browse
            </p>
            <p className="text-muted-foreground text-xs">
              PNG, JPG, GIF up to {formatBytes(maxSize)} each (max {maxFiles}{" "}
              files)
            </p>
          </div>

          <Button onClick={openFileDialog}>
            <UploadIcon  className="h-4 w-4" />
            Select images
          </Button>
        </div>
      </div>

      {/* Gallery Stats */}
      {files.length > 0 && (
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h4 className="text-sm font-medium">
              Gallery ({files.length}/{maxFiles})
            </h4>
            <div className="text-muted-foreground text-xs">
              Total:{" "}
              {formatBytes(
                files.reduce((acc, file) => acc + file.file.size, 0)
              )}
            </div>
          </div>
          <Button onClick={clearFiles} variant="outline" size="sm">
            Clear all
          </Button>
        </div>
      )}

      {/* Image Grid */}
      {files.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {files.map((fileItem) => (
            <div
              key={fileItem.id}
              className="group/item relative aspect-square"
            >
              {isImage(fileItem.file) && fileItem.preview ? (
                <>
                  {loadingImages[fileItem.id] !== false && (
                    <div className="bg-muted/50 absolute inset-0 flex items-center justify-center rounded-lg border">
                      <Spinner className="text-muted-foreground size-6" />
                    </div>
                  )}
                  <img
                    src={fileItem.preview}
                    alt={fileItem.file.name}
                    onLoad={() =>
                      setLoadingImages((prev) => ({
                        ...prev,
                        [fileItem.id]: false,
                      }))
                    }
                    className={cn(
                      "h-full w-full rounded-lg border object-cover transition-all group-hover/item:scale-105",
                      loadingImages[fileItem.id] !== false
                        ? "opacity-0"
                        : "opacity-100"
                    )}
                  />
                </>
              ) : (
                <div className="bg-muted flex h-full w-full items-center justify-center rounded-lg border">
                  <ImageIcon  className="text-muted-foreground h-8 w-8" />
                </div>
              )}

              {/* Overlay */}
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover/item:opacity-100">
                {/* View Button */}
                {fileItem.preview && (
                  <Button
                    onClick={() => {
                      setSelectedImage(fileItem.preview!)
                      setIsPreviewLoading(true)
                    }}
                    variant="secondary"
                    size="icon"
                    className="size-7"
                  >
                    <ZoomInIcon />
                  </Button>
                )}

                {/* Remove Button */}
                <Button
                  onClick={() => removeFile(fileItem.id)}
                  variant="secondary"
                  size="icon"
                  className="size-7"
                >
                  <XIcon />
                </Button>
              </div>

              {/* File Info */}
              <div className="absolute right-0 bottom-0 left-0 rounded-b-lg bg-black/70 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
                <p className="truncate text-xs font-medium">
                  {fileItem.file.name}
                </p>
                <p className="text-xs text-gray-300">
                  {formatBytes(fileItem.file.size)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error Messages */}
      {errors.length > 0 && (
        <Alert variant="destructive" className="mt-5">
          <CircleAlertIcon />
          <AlertTitle>File upload error(s)</AlertTitle>
          <AlertDescription>
            {errors.map((error, index) => (
              <p key={index} className="last:mb-0">
                {error}
              </p>
            ))}
          </AlertDescription>
        </Alert>
      )}

      {/* Image Preview Dialog */}
      <Dialog
        open={!!selectedImage}
        onOpenChange={(open) => !open && setSelectedImage(null)}
      >
        <DialogContent className="[&_[data-slot=dialog-close]]:text-muted-foreground [&_[data-slot=dialog-close]]:hover:text-foreground [&_[data-slot=dialog-close]]:bg-background w-full border-none bg-transparent p-0 shadow-none sm:max-w-xl [&_[data-slot=dialog-close]]:-end-7 [&_[data-slot=dialog-close]]:-top-7 [&_[data-slot=dialog-close]]:size-7 [&_[data-slot=dialog-close]]:rounded-full">
          <DialogHeader className="sr-only">
            <DialogTitle>Image Preview</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center">
            {selectedImage && (
              <>
                {isPreviewLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Spinner className="size-8 text-white" />
                  </div>
                )}
                <img
                  src={selectedImage}
                  alt="Preview"
                  onLoad={() => setIsPreviewLoading(false)}
                  className={cn(
                    "h-full w-auto rounded-lg object-contain transition-opacity duration-300",
                    isPreviewLoading ? "opacity-0" : "opacity-100"
                  )}
                />
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
