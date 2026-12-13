"use client"

import { useState, useEffect, useRef } from "react";
import { useSessionStorage } from "@/hooks/use-storage"
import { useAuth } from "@/components/auth-provider";
import axios from "axios"

interface ParkState {
  id: string,
  currency: string,
  facilities: {
    id: string,
    facility_name: string,
    address: string,
    address_geolocation: string
  }[],
  users: {
    id: string,
    first_name: string,
    last_name: string,
    full_name: string,
    email: string,
    phone: string
  }[],
  facility_groups: {
    id: string,
    group_name: string
  }[],
  vendor_groups: {
    id: string,
    group_name: string
  }[]
}

const HOST_URL = process.env.HOST_URL || "https://parkbay-api.fastapicloud.dev"

function getHeaders(authToken: string){
    if(authToken){
        return {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
        }
    }
}

const resourceMap = {
    reservations: "reservations",
    users: "users"
}

export function usePark(park_id?: string | null, userType: string = "system") {
    const [ parkData, setParkData ] = useSessionStorage("park-data", {})
    const { logout } = useAuth();
    // const [location, setLocation] = useState<ParkState | null>();

    const [ authToken, setAuthToken ] = useSessionStorage("auth-token", "")

    useEffect(() => {
        if (!authToken) {
            //TODO: show session expired alert dialog and route to /auth/login on dialog close
            setParkData({})
            logout()
            return;
        }

        if (park_id && !parkData.id) { // useful for switching park context
            // TODO: Fetch park data with GET requests and store. If auth response, setAuthToken as empty string
            axios.get(`${HOST_URL}/v1/parks/${park_id}`,{headers: getHeaders(authToken)})
                .then((response)=>{
                    setParkData({
                        id: park_id,
                        ...response.data
                    })
                    Object.entries(resourceMap).map(([k,v])=>{
                        getResource(k as keyof typeof resourceMap)
                    })
                })
            return;
        } else if (!parkData.id){
            setParkData({})
            logout()
            return;
        }
    }, [authToken]);

    const getResource = (resource: keyof typeof resourceMap, params?: Record<string, any>)=>{
        axios.get(`${HOST_URL}/v1/${resourceMap[resource]}`,
            {
                headers: getHeaders(authToken),
                params: {...params, "park_id": parkData.id}
            }).then((response)=>{
                console.log(response.data)
                setParkData({...parkData, [resource]: response.data})
            }).catch(function (error) {
                if (error.response) {
                    console.log("Error Data: ", error.response.data);
                    console.log("Error Request: ", error.request);
                    if(error.response.status === 401){
                        setParkData({})
                        setAuthToken("")
                        logout()
                    }

                } else {
                    console.log("Error Request: ", error.request);
                }
            }
        )
        return parkData[resource]
    }

    return [parkData, getResource]
}