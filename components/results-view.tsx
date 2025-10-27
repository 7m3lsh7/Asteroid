"use client"

import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Share2, Download, Map, Eye, Copy, Check } from "lucide-react"
import ImpactMap from "@/components/impact-map"
import RealMap from "@/components/real-map"
import { calculateImpactResults, type AsteroidParameters } from "@/lib/simulation-engine"
import { useState } from "react"

interface ResultsViewProps {
  data: any
}

export default function ResultsView({ data }: ResultsViewProps) {
  const [mapView, setMapView] = useState<"visualization" | "real">("visualization")
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "error">("idle")

  const impactResults = calculateImpactResults({
    asteroidSize: data.asteroidSize,
    velocity: data.velocity,
    impactAngle: data.impactAngle,
    latitude: data.latitude,
    longitude: data.longitude,
  } as AsteroidParameters)

  const handleShare = async () => {
    const text = `I simulated an asteroid impact with ${data.asteroidSize}m diameter at ${data.impactEnergy.toFixed(2)} megatons! Check out the Asteroid Impact Simulator.`

    try {
      if (navigator.share) {
        await navigator.share({
          title: "Asteroid Impact Simulation",
          text,
        })
      } else {
        // Fallback: Copy to clipboard if Web Share API not supported
        await navigator.clipboard.writeText(text)
        setShareStatus("copied")
        setTimeout(() => setShareStatus("idle"), 2000)
      }
    } catch (error: any) {
      // Handle user cancellation and permission errors gracefully
      if (error.name !== "AbortError") {
        console.log("[v0] Share error:", error.message)
        // Fallback to clipboard copy
        try {
          await navigator.clipboard.writeText(text)
          setShareStatus("copied")
          setTimeout(() => setShareStatus("idle"), 2000)
        } catch {
          setShareStatus("error")
          setTimeout(() => setShareStatus("idle"), 2000)
        }
      }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-white mb-2">Simulation Results</h1>
        <p className="text-slate-400 mb-8">Impact analysis and consequences</p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {/* Impact Energy */}
          <Card className="bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 border-cyan-400/30 p-6">
            <p className="text-sm text-slate-400 mb-2">Impact Energy</p>
            <p className="text-4xl font-bold text-cyan-400 mb-2">{impactResults.impactEnergy.toFixed(2)}</p>
            <p className="text-sm text-slate-400">Megatons TNT</p>
          </Card>

          {/* Crater Size */}
          <Card className="bg-gradient-to-br from-orange-400/10 to-orange-400/5 border-orange-400/30 p-6">
            <p className="text-sm text-slate-400 mb-2">Crater Diameter</p>
            <p className="text-4xl font-bold text-orange-400 mb-2">{impactResults.craterDiameter.toFixed(0)}</p>
            <p className="text-sm text-slate-400">Meters</p>
          </Card>

          {/* Seismic Magnitude */}
          <Card className="bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 border-cyan-400/30 p-6">
            <p className="text-sm text-slate-400 mb-2">Seismic Magnitude</p>
            <p className="text-4xl font-bold text-cyan-400 mb-2">{impactResults.seismicMagnitude.toFixed(1)}</p>
            <p className="text-sm text-slate-400">Richter Scale</p>
          </Card>

          {/* Blast Radius */}
          <Card className="bg-gradient-to-br from-orange-400/10 to-orange-400/5 border-orange-400/30 p-6">
            <p className="text-sm text-slate-400 mb-2">Blast Radius</p>
            <p className="text-4xl font-bold text-orange-400 mb-2">{impactResults.blastRadius.toFixed(1)}</p>
            <p className="text-sm text-slate-400">Kilometers</p>
          </Card>

          {/* Thermal Radius */}
          <Card className="bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 border-cyan-400/30 p-6">
            <p className="text-sm text-slate-400 mb-2">Thermal Radius</p>
            <p className="text-4xl font-bold text-cyan-400 mb-2">{impactResults.thermalRadius.toFixed(1)}</p>
            <p className="text-sm text-slate-400">Kilometers</p>
          </Card>

          {/* Ejecta Volume */}
          <Card className="bg-gradient-to-br from-orange-400/10 to-orange-400/5 border-orange-400/30 p-6">
            <p className="text-sm text-slate-400 mb-2">Ejecta Volume</p>
            <p className="text-4xl font-bold text-orange-400 mb-2">{impactResults.ejectaVolume.toFixed(2)}</p>
            <p className="text-sm text-slate-400">Cubic Kilometers</p>
          </Card>
        </div>

        <Card className="bg-slate-800 border-slate-700 p-8 mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-white">Impact Map</h2>
            <div className="flex gap-2">
              <Button
                onClick={() => setMapView("visualization")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  mapView === "visualization"
                    ? "bg-cyan-400 text-slate-950 font-bold"
                    : "bg-slate-700 hover:bg-slate-600 text-white"
                }`}
              >
                <Eye className="w-4 h-4" />
                Visualization
              </Button>
              <Button
                onClick={() => setMapView("real")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                  mapView === "real"
                    ? "bg-cyan-400 text-slate-950 font-bold"
                    : "bg-slate-700 hover:bg-slate-600 text-white"
                }`}
              >
                <Map className="w-4 h-4" />
                Real Map
              </Button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-lg flex items-center justify-center border border-slate-700 overflow-hidden">
            {mapView === "visualization" ? (
              <ImpactMap
                asteroidSize={data.asteroidSize}
                impactEnergy={impactResults.impactEnergy}
                latitude={data.latitude}
                longitude={data.longitude}
              />
            ) : (
              <RealMap
                latitude={data.latitude}
                longitude={data.longitude}
                blastRadius={impactResults.blastRadius}
                thermalRadius={impactResults.thermalRadius}
                impactEnergy={impactResults.impactEnergy}
              />
            )}
          </div>
        </Card>

        {/* Detailed Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="bg-slate-800 border-slate-700 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Impact Consequences</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <span className="text-cyan-400 font-bold">•</span>
                <span className="text-slate-400">Crater depth: {impactResults.craterDepth.toFixed(0)}m</span>
              </li>
              <li className="flex gap-3">
                <span className="text-orange-400 font-bold">•</span>
                <span className="text-slate-400">
                  Thermal radiation: Extreme heat within {impactResults.thermalRadius.toFixed(1)}km
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-cyan-400 font-bold">•</span>
                <span className="text-slate-400">
                  {impactResults.isOceanImpact
                    ? `Tsunami height: ${impactResults.tsunamiHeight.toFixed(1)}m`
                    : "Tsunami potential: Low (land impact)"}
                </span>
              </li>
              <li className="flex gap-3">
                <span className="text-orange-400 font-bold">•</span>
                <span className="text-slate-400">
                  Temperature change: {impactResults.globalTemperatureChange.toFixed(2)}°C
                </span>
              </li>
            </ul>
          </Card>

          <Card className="bg-slate-800 border-slate-700 p-6">
            <h3 className="text-xl font-bold text-white mb-4">Mitigation Strategies</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3">
                <span className="text-cyan-400 font-bold">•</span>
                <span className="text-slate-400">Kinetic impactor: Deflect with spacecraft</span>
              </li>
              <li className="flex gap-3">
                <span className="text-orange-400 font-bold">•</span>
                <span className="text-slate-400">Gravity tractor: Use gravitational pull</span>
              </li>
              <li className="flex gap-3">
                <span className="text-cyan-400 font-bold">•</span>
                <span className="text-slate-400">Nuclear deflection: Last resort option</span>
              </li>
              <li className="flex gap-3">
                <span className="text-orange-400 font-bold">•</span>
                <span className="text-slate-400">Early warning: Detection and tracking</span>
              </li>
            </ul>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-4 flex-wrap">
          <Button
            onClick={handleShare}
            className={`flex-1 min-w-48 font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
              shareStatus === "copied"
                ? "bg-green-500 hover:bg-green-600 text-white"
                : shareStatus === "error"
                  ? "bg-red-500 hover:bg-red-600 text-white"
                  : "bg-cyan-400 hover:bg-cyan-500 text-slate-950"
            }`}
          >
            {shareStatus === "copied" ? (
              <>
                <Check className="w-4 h-4" />
                Copied to Clipboard
              </>
            ) : shareStatus === "error" ? (
              <>
                <Copy className="w-4 h-4" />
                Copy Failed
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                Share Results
              </>
            )}
          </Button>
          <Button className="flex-1 min-w-48 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2">
            <Download className="w-4 h-4" />
            Download Report
          </Button>
        </div>
      </div>
    </div>
  )
}
