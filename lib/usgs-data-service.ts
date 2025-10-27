// USGS data service for environmental and geological impacts
import axios from "axios"

export interface TsunamiZone {
  latitude: number
  longitude: number
  riskLevel: "high" | "medium" | "low"
  distance: number
}

export interface SeismicData {
  latitude: number
  longitude: number
  magnitude: number
  depth: number
  timestamp: string
}

export interface TopographyData {
  latitude: number
  longitude: number
  elevation: number
}

// Fetch tsunami zones near impact location
export async function getTsunamiZones(latitude: number, longitude: number, radiusKm: number): Promise<TsunamiZone[]> {
  try {
    // USGS Earthquake Hazards Program API
    const response = await axios.get("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson")

    const tsunamiZones: TsunamiZone[] = []

    response.data.features.forEach((feature: any) => {
      const [lon, lat] = feature.geometry.coordinates
      const distance = calculateDistance(latitude, longitude, lat, lon)

      if (distance <= radiusKm) {
        const magnitude = feature.properties.mag || 0
        let riskLevel: "high" | "medium" | "low" = "low"

        if (magnitude >= 7) riskLevel = "high"
        else if (magnitude >= 5) riskLevel = "medium"

        tsunamiZones.push({
          latitude: lat,
          longitude: lon,
          riskLevel,
          distance,
        })
      }
    })

    return tsunamiZones
  } catch (error) {
    console.error("Error fetching tsunami zones:", error)
    return []
  }
}

// Get seismic activity data
export async function getSeismicData(latitude: number, longitude: number, radiusKm: number): Promise<SeismicData[]> {
  try {
    const response = await axios.get("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_week.geojson")

    const seismicData: SeismicData[] = []

    response.data.features.forEach((feature: any) => {
      const [lon, lat, depth] = feature.geometry.coordinates
      const distance = calculateDistance(latitude, longitude, lat, lon)

      if (distance <= radiusKm) {
        seismicData.push({
          latitude: lat,
          longitude: lon,
          magnitude: feature.properties.mag || 0,
          depth: depth || 0,
          timestamp: new Date(feature.properties.time).toISOString(),
        })
      }
    })

    return seismicData
  } catch (error) {
    console.error("Error fetching seismic data:", error)
    return []
  }
}

// Get elevation data for topography
export async function getTopographyData(latitude: number, longitude: number): Promise<TopographyData | null> {
  try {
    // Using Open Elevation API as alternative to USGS
    const response = await axios.get(`https://api.open-elevation.com/api/v1/lookup`, {
      params: {
        locations: `${latitude},${longitude}`,
      },
    })

    if (response.data.results && response.data.results.length > 0) {
      const result = response.data.results[0]
      return {
        latitude: result.latitude,
        longitude: result.longitude,
        elevation: result.elevation,
      }
    }
    return null
  } catch (error) {
    console.error("Error fetching topography data:", error)
    return null
  }
}

// Calculate distance between two coordinates (Haversine formula)
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
