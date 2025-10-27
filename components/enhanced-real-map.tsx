"use client"

import { useEffect, useRef, useState } from "react"
import { getTsunamiZones, getSeismicData } from "@/lib/usgs-data-service"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface EnhancedRealMapProps {
  impactLatitude: number
  impactLongitude: number
  blastRadius: number
  thermalRadius: number
  seismicRadius: number
  tsunamiRadius: number
  userLatitude?: number
  userLongitude?: number
}

export function EnhancedRealMap({
  impactLatitude,
  impactLongitude,
  blastRadius,
  thermalRadius,
  seismicRadius,
  tsunamiRadius,
  userLatitude = 40,
  userLongitude = -95,
}: EnhancedRealMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [tsunamiZones, setTsunamiZones] = useState<any[]>([])
  const [seismicData, setSeismicData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showTsunami, setShowTsunami] = useState(true)
  const [showSeismic, setShowSeismic] = useState(true)
  const [showImpactZones, setShowImpactZones] = useState(true)

  useEffect(() => {
    const loadUSGSData = async () => {
      setLoading(true)
      const [tsunamis, seismic] = await Promise.all([
        getTsunamiZones(impactLatitude, impactLongitude, tsunamiRadius * 1.5),
        getSeismicData(impactLatitude, impactLongitude, seismicRadius * 1.5),
      ])
      setTsunamiZones(tsunamis)
      setSeismicData(seismic)
      setLoading(false)
    }

    loadUSGSData()
  }, [impactLatitude, impactLongitude, tsunamiRadius, seismicRadius])

  useEffect(() => {
    if (!canvasRef.current) return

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
      const centerLat = impactLatitude
      const centerLon = impactLongitude
      const scale = 50 // pixels per degree

      const x = width / 2 + (lon - centerLon) * scale
      const y = height / 2 - (lat - centerLat) * scale

      return { x, y }
    }

    // Draw impact zones if enabled
    if (showImpactZones) {
      const center = latLonToCanvas(impactLatitude, impactLongitude)

      // Tsunami zone
      ctx.fillStyle = "rgba(59, 130, 246, 0.1)"
      ctx.beginPath()
      ctx.arc(center.x, center.y, (tsunamiRadius / 111) * 50, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "rgba(59, 130, 246, 0.4)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Seismic zone
      ctx.fillStyle = "rgba(168, 85, 247, 0.1)"
      ctx.beginPath()
      ctx.arc(center.x, center.y, (seismicRadius / 111) * 50, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "rgba(168, 85, 247, 0.4)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Thermal zone
      ctx.fillStyle = "rgba(255, 107, 53, 0.1)"
      ctx.beginPath()
      ctx.arc(center.x, center.y, (thermalRadius / 111) * 50, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "rgba(255, 107, 53, 0.5)"
      ctx.lineWidth = 2
      ctx.stroke()

      // Blast zone
      ctx.fillStyle = "rgba(239, 68, 68, 0.15)"
      ctx.beginPath()
      ctx.arc(center.x, center.y, (blastRadius / 111) * 50, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = "rgba(239, 68, 68, 0.7)"
      ctx.lineWidth = 3
      ctx.stroke()

      // Impact point
      ctx.fillStyle = "#fbbf24"
      ctx.beginPath()
      ctx.arc(center.x, center.y, 6, 0, Math.PI * 2)
      ctx.fill()
    }

    // Draw tsunami zones from USGS data
    if (showTsunami && tsunamiZones.length > 0) {
      tsunamiZones.forEach((zone) => {
        const pos = latLonToCanvas(zone.latitude, zone.longitude)

        const colorMap: Record<string, string> = {
          high: "rgba(239, 68, 68, 0.6)",
          medium: "rgba(251, 146, 60, 0.6)",
          low: "rgba(34, 197, 94, 0.6)",
        }

        ctx.fillStyle = colorMap[zone.riskLevel] || "rgba(100, 116, 139, 0.6)"
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    // Draw seismic data from USGS
    if (showSeismic && seismicData.length > 0) {
      seismicData.forEach((quake) => {
        const pos = latLonToCanvas(quake.latitude, quake.longitude)
        const magnitude = quake.magnitude || 0

        // Size based on magnitude
        const size = Math.max(3, magnitude * 2)

        ctx.fillStyle = "rgba(168, 85, 247, 0.5)"
        ctx.beginPath()
        ctx.arc(pos.x, pos.y, size, 0, Math.PI * 2)
        ctx.fill()

        // Draw magnitude label
        ctx.fillStyle = "rgba(168, 85, 247, 0.8)"
        ctx.font = "10px sans-serif"
        ctx.textAlign = "center"
        ctx.fillText(magnitude.toFixed(1), pos.x, pos.y + 12)
      })
    }

    // Draw user location
    const userPos = latLonToCanvas(userLatitude, userLongitude)
    ctx.fillStyle = "#06b6d4"
    ctx.beginPath()
    ctx.arc(userPos.x, userPos.y, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "#06b6d4"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw legend
    const legendX = 10
    const legendY = 10
    const legendItemHeight = 20

    ctx.fillStyle = "rgba(15, 23, 42, 0.8)"
    ctx.fillRect(legendX, legendY, 200, 140)
    ctx.strokeStyle = "rgba(100, 116, 139, 0.5)"
    ctx.lineWidth = 1
    ctx.strokeRect(legendX, legendY, 200, 140)

    ctx.fillStyle = "#e2e8f0"
    ctx.font = "bold 12px sans-serif"
    ctx.textAlign = "left"
    ctx.fillText("Legend", legendX + 10, legendY + 20)

    ctx.font = "11px sans-serif"
    let currentY = legendY + 40

    // Impact zones legend
    if (showImpactZones) {
      ctx.fillStyle = "rgba(239, 68, 68, 0.7)"
      ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
      ctx.fillStyle = "#e2e8f0"
      ctx.fillText("Blast Zone", legendX + 30, currentY)
      currentY += legendItemHeight
    }

    // Tsunami legend
    if (showTsunami) {
      ctx.fillStyle = "rgba(59, 130, 246, 0.7)"
      ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
      ctx.fillStyle = "#e2e8f0"
      ctx.fillText("Tsunami Risk", legendX + 30, currentY)
      currentY += legendItemHeight
    }

    // Seismic legend
    if (showSeismic) {
      ctx.fillStyle = "rgba(168, 85, 247, 0.7)"
      ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
      ctx.fillStyle = "#e2e8f0"
      ctx.fillText("Seismic Activity", legendX + 30, currentY)
      currentY += legendItemHeight
    }

    // User location legend
    ctx.fillStyle = "#06b6d4"
    ctx.fillRect(legendX + 10, currentY - 8, 12, 12)
    ctx.fillStyle = "#e2e8f0"
    ctx.fillText("Your Location", legendX + 30, currentY)
  }, [
    impactLatitude,
    impactLongitude,
    blastRadius,
    thermalRadius,
    seismicRadius,
    tsunamiRadius,
    userLatitude,
    userLongitude,
    tsunamiZones,
    seismicData,
    showTsunami,
    showSeismic,
    showImpactZones,
  ])

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-cyan-400">Real Map with USGS Data</CardTitle>
        <CardDescription className="text-slate-400">
          Impact zones overlaid with real tsunami and seismic data
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={showImpactZones}
              onChange={(e) => setShowImpactZones(e.target.checked)}
              className="rounded"
            />
            Impact Zones
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={showTsunami}
              onChange={(e) => setShowTsunami(e.target.checked)}
              className="rounded"
            />
            Tsunami Risk
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={showSeismic}
              onChange={(e) => setShowSeismic(e.target.checked)}
              className="rounded"
            />
            Seismic Activity
          </label>
        </div>

        <canvas
          ref={canvasRef}
          width={600}
          height={500}
          className="w-full border border-slate-700 rounded bg-slate-950"
        />

        {loading && <p className="text-slate-400 text-sm">Loading USGS data...</p>}

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800 p-3 rounded border border-slate-700">
            <div className="text-xs text-slate-400">Tsunami Zones Detected</div>
            <div className="text-lg font-bold text-blue-400">{tsunamiZones.length}</div>
          </div>
          <div className="bg-slate-800 p-3 rounded border border-slate-700">
            <div className="text-xs text-slate-400">Seismic Events</div>
            <div className="text-lg font-bold text-purple-400">{seismicData.length}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
