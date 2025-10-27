"use client"

import { useEffect, useRef, useState } from "react"
import { Card } from "@/components/ui/card"
import { calculatePopulationAffected, getPopulationDensityCategory } from "@/lib/population-calculator"

interface RealMapProps {
  latitude: number
  longitude: number
  blastRadius: number
  thermalRadius: number
  impactEnergy: number
}

export default function RealMap({ latitude, longitude, blastRadius, thermalRadius, impactEnergy }: RealMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [populationData, setPopulationData] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get user's location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        () => {
          // Default to impact location if geolocation fails
          setUserLocation({ lat: latitude, lng: longitude })
        },
      )
    } else {
      setUserLocation({ lat: latitude, lng: longitude })
    }
  }, [latitude, longitude])

  useEffect(() => {
    if (!userLocation) return

    // Calculate population affected
    const popData = calculatePopulationAffected(blastRadius, thermalRadius, latitude, longitude)
    setPopulationData(popData)
    setLoading(false)
  }, [userLocation, latitude, longitude, blastRadius, thermalRadius])

  useEffect(() => {
    if (!canvasRef.current || !userLocation) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height

    // Draw map background
    ctx.fillStyle = "#1e293b"
    ctx.fillRect(0, 0, width, height)

    // Draw grid
    ctx.strokeStyle = "rgba(100, 116, 139, 0.2)"
    ctx.lineWidth = 1
    for (let i = 0; i <= 10; i++) {
      const x = (width / 10) * i
      const y = (height / 10) * i
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }

    // Helper function to convert lat/lon to canvas coordinates
    const latLonToCanvas = (lat: number, lon: number) => {
      const centerLat = latitude
      const centerLon = longitude
      const scale = 50 // pixels per degree

      const x = width / 2 + (lon - centerLon) * scale
      const y = height / 2 - (lat - centerLat) * scale

      return { x, y }
    }

    const center = latLonToCanvas(latitude, longitude)

    // Draw thermal radius circle
    ctx.fillStyle = "rgba(255, 152, 0, 0.1)"
    ctx.beginPath()
    ctx.arc(center.x, center.y, (thermalRadius / 111) * 50, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "rgba(255, 152, 0, 0.4)"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw blast radius circle
    ctx.fillStyle = "rgba(255, 107, 53, 0.15)"
    ctx.beginPath()
    ctx.arc(center.x, center.y, (blastRadius / 111) * 50, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "rgba(255, 107, 53, 0.7)"
    ctx.lineWidth = 3
    ctx.stroke()

    // Draw impact point
    ctx.fillStyle = "#fbbf24"
    ctx.beginPath()
    ctx.arc(center.x, center.y, 8, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "#ff6b35"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw user location if different from impact
    if (Math.abs(userLocation.lat - latitude) > 0.1 || Math.abs(userLocation.lng - longitude) > 0.1) {
      const userPos = latLonToCanvas(userLocation.lat, userLocation.lng)
      ctx.fillStyle = "#06b6d4"
      ctx.beginPath()
      ctx.arc(userPos.x, userPos.y, 6, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "#06b6d4"
      ctx.lineWidth = 2
      ctx.stroke()
    }

    // Draw legend
    const legendX = 10
    const legendY = 10
    const legendItemHeight = 20

    ctx.fillStyle = "rgba(15, 23, 42, 0.9)"
    ctx.fillRect(legendX, legendY, 180, 100)
    ctx.strokeStyle = "rgba(100, 116, 139, 0.5)"
    ctx.lineWidth = 1
    ctx.strokeRect(legendX, legendY, 180, 100)

    ctx.fillStyle = "#e2e8f0"
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "left"
    ctx.fillText("Legend", legendX + 10, legendY + 20)

    ctx.font = "11px sans-serif"
    let currentY = legendY + 40

    // Blast zone
    ctx.fillStyle = "rgba(255, 107, 53, 0.7)"
    ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
    ctx.fillStyle = "#e2e8f0"
    ctx.fillText("Blast Zone", legendX + 30, currentY)
    currentY += legendItemHeight

    // Thermal zone
    ctx.fillStyle = "rgba(255, 152, 0, 0.7)"
    ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
    ctx.fillStyle = "#e2e8f0"
    ctx.fillText("Thermal Zone", legendX + 30, currentY)
    currentY += legendItemHeight

    // Impact point
    ctx.fillStyle = "#fbbf24"
    ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
    ctx.fillStyle = "#e2e8f0"
    ctx.fillText("Impact Point", legendX + 30, currentY)
    currentY += legendItemHeight

    // User location
    ctx.fillStyle = "#06b6d4"
    ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
    ctx.fillStyle = "#e2e8f0"
    ctx.fillText("Your Location", legendX + 30, currentY)
  }, [latitude, longitude, blastRadius, thermalRadius, userLocation])

  return (
    <div className="space-y-4">
      <canvas
        ref={canvasRef}
        width={600}
        height={400}
        className="w-full border border-slate-700 rounded bg-slate-950"
      />

      {populationData && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-gradient-to-br from-red-400/10 to-red-400/5 border-red-400/30 p-4">
            <p className="text-sm text-slate-400 mb-2">Population Affected</p>
            <p className="text-3xl font-bold text-red-400 mb-2">{(populationData.totalAffected / 1e6).toFixed(1)}M</p>
            <p className="text-sm text-slate-400">
              {populationData.percentageAffected.toFixed(3)}% of world population
            </p>
          </Card>

          <Card className="bg-gradient-to-br from-orange-400/10 to-orange-400/5 border-orange-400/30 p-4">
            <p className="text-sm text-slate-400 mb-2">Population Density</p>
            <p className="text-3xl font-bold text-orange-400 mb-2">
              {getPopulationDensityCategory(latitude, longitude)}
            </p>
            <p className="text-sm text-slate-400">in impact region</p>
          </Card>

          <Card className="bg-gradient-to-br from-cyan-400/10 to-cyan-400/5 border-cyan-400/30 p-4">
            <p className="text-sm text-slate-400 mb-2">Blast Zone Population</p>
            <p className="text-2xl font-bold text-cyan-400">{(populationData.blastAffected / 1e6).toFixed(2)}M</p>
            <p className="text-xs text-slate-400">within {blastRadius.toFixed(1)} km</p>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-400/10 to-yellow-400/5 border-yellow-400/30 p-4">
            <p className="text-sm text-slate-400 mb-2">Thermal Zone Population</p>
            <p className="text-2xl font-bold text-yellow-400">{(populationData.thermalAffected / 1e6).toFixed(2)}M</p>
            <p className="text-xs text-slate-400">within {thermalRadius.toFixed(1)} km</p>
          </Card>
        </div>
      )}
    </div>
  )
}
