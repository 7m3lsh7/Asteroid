"use client"

import { useState, useEffect } from "react"
import { fetchNEODataAction, getImpactor2025Data, type AsteroidData } from "@/lib/nasa-neo-actions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export function NASADataBrowser() {
  const [asteroids, setAsteroids] = useState<AsteroidData[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedAsteroid, setSelectedAsteroid] = useState<AsteroidData | null>(null)

  useEffect(() => {
    const loadData = async () => {
      setLoading(true)
      // Get Impactor-2025 and recent NEO data
      const impactor = getImpactor2025Data()
      const today = new Date()
      const startDate = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)

      const formatDate = (date: Date) => date.toISOString().split("T")[0]
      const neoData = await fetchNEODataAction(formatDate(startDate), formatDate(today))

      setAsteroids([impactor, ...neoData.slice(0, 9)])
      setSelectedAsteroid(impactor)
      setLoading(false)
    }

    loadData()
  }, [])

  if (loading) {
    return (
      <Card className="bg-slate-900 border-slate-700">
        <CardContent className="pt-6">
          <p className="text-slate-400">Loading NASA NEO data...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-cyan-400">NASA Near-Earth Objects</CardTitle>
          <CardDescription className="text-slate-400">Real asteroid data from NASA's NEO API</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-slate-300">Available Asteroids</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {asteroids.map((asteroid) => (
                  <button
                    key={asteroid.id}
                    onClick={() => setSelectedAsteroid(asteroid)}
                    className={`w-full text-left p-3 rounded border transition-colors ${
                      selectedAsteroid?.id === asteroid.id
                        ? "bg-cyan-900 border-cyan-400"
                        : "bg-slate-800 border-slate-700 hover:border-cyan-400"
                    }`}
                  >
                    <div className="font-semibold text-slate-100">{asteroid.name}</div>
                    <div className="text-xs text-slate-400">
                      {asteroid.is_potentially_hazardous_asteroid && (
                        <span className="text-orange-400">⚠ Potentially Hazardous</span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {selectedAsteroid && (
              <div className="space-y-3 bg-slate-800 p-4 rounded border border-slate-700">
                <h3 className="text-sm font-semibold text-slate-300">Asteroid Details</h3>
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-slate-400">Name:</span>
                    <span className="text-slate-100 ml-2">{selectedAsteroid.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">Diameter:</span>
                    <span className="text-slate-100 ml-2">
                      {(
                        (selectedAsteroid.diameter.kilometers.estimated_diameter_max +
                          selectedAsteroid.diameter.kilometers.estimated_diameter_min) /
                        2
                      ).toFixed(2)}{" "}
                      km
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Hazardous:</span>
                    <span
                      className={`ml-2 ${
                        selectedAsteroid.is_potentially_hazardous_asteroid ? "text-orange-400" : "text-green-400"
                      }`}
                    >
                      {selectedAsteroid.is_potentially_hazardous_asteroid ? "Yes" : "No"}
                    </span>
                  </div>
                  {selectedAsteroid.close_approach_data[0] && (
                    <>
                      <div>
                        <span className="text-slate-400">Velocity:</span>
                        <span className="text-slate-100 ml-2">
                          {selectedAsteroid.close_approach_data[0].relative_velocity.kilometers_per_second.toFixed(2)}{" "}
                          km/s
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Close Approach:</span>
                        <span className="text-slate-100 ml-2">
                          {selectedAsteroid.close_approach_data[0].close_approach_date}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
