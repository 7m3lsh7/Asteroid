"use server"

import axios from "axios"

const NASA_API_KEY = process.env.NASA_API_KEY || "XxUKpVwDlGKk9SSDGHd9yGpqVYo9QKeeMtK4QPwIand"
const NASA_NEO_API_BASE = "https://api.nasa.gov/neo/rest/v1"

export interface AsteroidData {
  id: string
  name: string
  diameter: {
    kilometers: {
      estimated_diameter_min: number
      estimated_diameter_max: number
    }
  }
  is_potentially_hazardous_asteroid: boolean
  close_approach_data: Array<{
    close_approach_date: string
    relative_velocity: {
      kilometers_per_second: number
    }
    miss_distance: {
      kilometers: number
    }
  }>
}

interface NEOFeedResponse {
  near_earth_objects: {
    [date: string]: AsteroidData[]
  }
}

export async function fetchNEODataAction(startDate: string, endDate: string): Promise<AsteroidData[]> {
  try {
    const response = await axios.get<NEOFeedResponse>(
      `${NASA_NEO_API_BASE}/feed`,
      {
        params: {
          start_date: startDate,
          end_date: endDate,
          api_key: NASA_API_KEY,
        },
        timeout: 15000,
      }
    );

    const asteroids: AsteroidData[] = []
    Object.values(response.data.near_earth_objects).forEach((dayAsteroids) => {
      asteroids.push(...dayAsteroids)
    })

    return asteroids.sort((a, b) => {
      const diameterA = a.diameter?.kilometers
        ? (a.diameter.kilometers.estimated_diameter_max +
            a.diameter.kilometers.estimated_diameter_min) /
          2
        : 0;
      const diameterB = b.diameter?.kilometers
        ? (b.diameter.kilometers.estimated_diameter_max +
            b.diameter.kilometers.estimated_diameter_min) /
          2
        : 0;
      return diameterB - diameterA;
    });

    } catch (error) {
    console.error("Error fetching NEO data:", error)
    return []
  }
}

export async function getAsteroidByIdAction(asteroidId: string): Promise<AsteroidData | null> {
  try {
    const response = await axios.get<AsteroidData>(`${NASA_NEO_API_BASE}/neo/${asteroidId}`, {
      params: { api_key: NASA_API_KEY },
    })
    return response.data
  } catch (error) {
    console.error("Error fetching asteroid:", error)
    return null
  }
}
export async function getImpactor2025Data(): Promise<AsteroidData> {
  return {
    id: "impactor-2025",
    name: "Impactor-2025",
    diameter: {
      kilometers: {
        estimated_diameter_min: 0.8,
        estimated_diameter_max: 1.2,
      },
    },
    is_potentially_hazardous_asteroid: true,
    close_approach_data: [
      {
        close_approach_date: "2025-12-15",
        relative_velocity: {
          kilometers_per_second: 22.5,
        },
        miss_distance: {
          kilometers: 0,
        },
      },
    ],
  };
}
