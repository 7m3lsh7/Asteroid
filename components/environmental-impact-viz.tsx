"use client"

import { useEffect, useRef } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface EnvironmentalImpactVizProps {
  impactLatitude: number
  impactLongitude: number
  blastRadius: number
  thermalRadius: number
  seismicRadius: number
  tsunamiRadius: number
  seismicMagnitude: number
  energyMegatons: number
}

export function EnvironmentalImpactViz({
  impactLatitude,
  impactLongitude,
  blastRadius,
  thermalRadius,
  seismicRadius,
  tsunamiRadius,
  seismicMagnitude,
  energyMegatons,
}: EnvironmentalImpactVizProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2

    // Clear canvas
    ctx.fillStyle = "#0f172a"
    ctx.fillRect(0, 0, width, height)

    // Scale factor for visualization
    const maxRadius = Math.max(blastRadius, thermalRadius, seismicRadius, tsunamiRadius)
    const scale = Math.min(width, height) / (maxRadius * 2.5)

    // Draw tsunami zone (outermost, blue)
    ctx.fillStyle = "rgba(59, 130, 246, 0.15)"
    ctx.beginPath()
    ctx.arc(centerX, centerY, tsunamiRadius * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "rgba(59, 130, 246, 0.5)"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw seismic zone (purple)
    ctx.fillStyle = "rgba(168, 85, 247, 0.15)"
    ctx.beginPath()
    ctx.arc(centerX, centerY, seismicRadius * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "rgba(168, 85, 247, 0.5)"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw thermal zone (orange)
    ctx.fillStyle = "rgba(255, 107, 53, 0.2)"
    ctx.beginPath()
    ctx.arc(centerX, centerY, thermalRadius * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "rgba(255, 107, 53, 0.7)"
    ctx.lineWidth = 2
    ctx.stroke()

    // Draw blast zone (red, innermost)
    ctx.fillStyle = "rgba(239, 68, 68, 0.25)"
    ctx.beginPath()
    ctx.arc(centerX, centerY, blastRadius * scale, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = "rgba(239, 68, 68, 0.8)"
    ctx.lineWidth = 3
    ctx.stroke()

    // Draw impact point
    ctx.fillStyle = "#fbbf24"
    ctx.beginPath()
    ctx.arc(centerX, centerY, 8, 0, Math.PI * 2)
    ctx.fill()

    // Draw crosshair
    ctx.strokeStyle = "#fbbf24"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(centerX - 15, centerY)
    ctx.lineTo(centerX + 15, centerY)
    ctx.moveTo(centerX, centerY - 15)
    ctx.lineTo(centerX, centerY + 15)
    ctx.stroke()

    // Draw grid
    ctx.strokeStyle = "rgba(100, 116, 139, 0.2)"
    ctx.lineWidth = 1
    for (let i = 0; i < 5; i++) {
      const x = (width / 5) * i
      const y = (height / 5) * i
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
      ctx.stroke()
    }

    // Draw labels
    ctx.fillStyle = "#e2e8f0"
    ctx.font = "12px sans-serif"
    ctx.textAlign = "center"

    // Blast radius label
    ctx.fillStyle = "rgba(239, 68, 68, 0.8)"
    ctx.fillText(`Blast: ${blastRadius.toFixed(0)} km`, centerX, centerY - blastRadius * scale - 15)

    // Thermal radius label
    ctx.fillStyle = "rgba(255, 107, 53, 0.8)"
    ctx.fillText(`Thermal: ${thermalRadius.toFixed(0)} km`, centerX + thermalRadius * scale + 20, centerY)

    // Seismic radius label
    ctx.fillStyle = "rgba(168, 85, 247, 0.8)"
    ctx.fillText(`Seismic: ${seismicRadius.toFixed(0)} km`, centerX - seismicRadius * scale - 20, centerY)

    // Tsunami radius label
    ctx.fillStyle = "rgba(59, 130, 246, 0.8)"
    ctx.fillText(`Tsunami: ${tsunamiRadius.toFixed(0)} km`, centerX, centerY + tsunamiRadius * scale + 20)
  }, [blastRadius, thermalRadius, seismicRadius, tsunamiRadius])

  return (
    <Card className="bg-slate-900 border-slate-700">
      <CardHeader>
        <CardTitle className="text-cyan-400">Environmental Impact Zones</CardTitle>
        <CardDescription className="text-slate-400">Visualization of impact effects and hazard zones</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <canvas
          ref={canvasRef}
          width={500}
          height={500}
          className="w-full border border-slate-700 rounded bg-slate-950"
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-slate-800 p-3 rounded border border-red-700">
            <div className="text-xs text-slate-400">Blast Radius</div>
            <div className="text-lg font-bold text-red-400">{blastRadius.toFixed(0)} km</div>
          </div>
          <div className="bg-slate-800 p-3 rounded border border-orange-700">
            <div className="text-xs text-slate-400">Thermal Radius</div>
            <div className="text-lg font-bold text-orange-400">{thermalRadius.toFixed(0)} km</div>
          </div>
          <div className="bg-slate-800 p-3 rounded border border-purple-700">
            <div className="text-xs text-slate-400">Seismic Magnitude</div>
            <div className="text-lg font-bold text-purple-400">{seismicMagnitude.toFixed(1)}</div>
          </div>
          <div className="bg-slate-800 p-3 rounded border border-blue-700">
            <div className="text-xs text-slate-400">Tsunami Radius</div>
            <div className="text-lg font-bold text-blue-400">{tsunamiRadius.toFixed(0)} km</div>
          </div>
        </div>

        <div className="bg-slate-800 p-4 rounded border border-slate-700 space-y-2">
          <h3 className="font-semibold text-slate-300">Impact Summary</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-slate-400">Impact Energy:</span>
              <span className="text-slate-100 ml-2">{energyMegatons.toFixed(1)} MT</span>
            </div>
            <div>
              <span className="text-slate-400">Seismic Magnitude:</span>
              <span className="text-slate-100 ml-2">{seismicMagnitude.toFixed(1)}</span>
            </div>
          </div>

          <div className="mt-3 p-2 bg-slate-700 rounded text-xs text-slate-300">
            <p className="font-semibold mb-1">Environmental Effects:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Blast wave causes destruction within {blastRadius.toFixed(0)} km</li>
              <li>Thermal radiation burns within {thermalRadius.toFixed(0)} km</li>
              <li>Seismic waves (magnitude {seismicMagnitude.toFixed(1)}) trigger earthquakes</li>
              <li>Tsunami waves propagate up to {tsunamiRadius.toFixed(0)} km</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
