"use client"

import { useEffect, useRef } from "react"

interface ImpactMapProps {
  asteroidSize: number
  impactEnergy: number
  latitude: number
  longitude: number
}

export default function ImpactMap({ asteroidSize, impactEnergy, latitude, longitude }: ImpactMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = canvas.width
    const height = canvas.height
    const centerX = width / 2
    const centerY = height / 2

    // Clear canvas
    ctx.fillStyle = "#0a0e27"
    ctx.fillRect(0, 0, width, height)

    // Draw Earth background
    ctx.fillStyle = "#2196f3"
    ctx.beginPath()
    ctx.arc(centerX, centerY, 120, 0, Math.PI * 2)
    ctx.fill()

    // Draw continents (simplified)
    ctx.fillStyle = "#1a5490"
    // North America
    ctx.fillRect(centerX - 80, centerY - 60, 40, 50)
    // South America
    ctx.fillRect(centerX - 70, centerY + 20, 25, 40)
    // Europe/Africa
    ctx.fillRect(centerX - 20, centerY - 80, 50, 100)
    // Asia
    ctx.fillRect(centerX + 30, centerY - 70, 60, 80)
    // Australia
    ctx.fillRect(centerX + 70, centerY + 40, 25, 30)

    // Calculate impact point on map
    const impactLat = latitude
    const impactLon = longitude
    const mapX = centerX + (impactLon / 180) * 120
    const mapY = centerY - (impactLat / 90) * 120

    // Calculate blast radius based on asteroid size
    const blastRadius = Math.max(5, Math.min(60, asteroidSize / 100))
    const thermalRadius = blastRadius * 1.5
    const seismicRadius = blastRadius * 2.5

    // Draw seismic zone (outermost)
    ctx.strokeStyle = "rgba(244, 67, 54, 0.3)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(mapX, mapY, seismicRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Draw thermal radiation zone
    ctx.strokeStyle = "rgba(255, 152, 0, 0.4)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(mapX, mapY, thermalRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Draw blast radius
    ctx.strokeStyle = "rgba(255, 107, 53, 0.6)"
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(mapX, mapY, blastRadius, 0, Math.PI * 2)
    ctx.stroke()

    // Draw impact point
    ctx.fillStyle = "#ff6b35"
    ctx.beginPath()
    ctx.arc(mapX, mapY, 4, 0, Math.PI * 2)
    ctx.fill()

    // Draw impact point glow
    ctx.strokeStyle = "rgba(255, 107, 53, 0.5)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(mapX, mapY, 8, 0, Math.PI * 2)
    ctx.stroke()

    // Draw grid lines
    ctx.strokeStyle = "rgba(58, 69, 99, 0.3)"
    ctx.lineWidth = 1
    for (let i = -180; i <= 180; i += 60) {
      const x = centerX + (i / 180) * 120
      ctx.beginPath()
      ctx.moveTo(x, centerY - 120)
      ctx.lineTo(x, centerY + 120)
      ctx.stroke()
    }

    for (let i = -90; i <= 90; i += 45) {
      const y = centerY - (i / 90) * 120
      ctx.beginPath()
      ctx.moveTo(centerX - 120, y)
      ctx.lineTo(centerX + 120, y)
      ctx.stroke()
    }

    // Draw Earth border
    ctx.strokeStyle = "#00d4ff"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(centerX, centerY, 120, 0, Math.PI * 2)
    ctx.stroke()

    // Draw legend
    const legendX = 20
    const legendY = 20

    // Seismic zone
    ctx.strokeStyle = "rgba(244, 67, 54, 0.3)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(legendX + 10, legendY + 10, 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = "#e8eaf6"
    ctx.font = "12px sans-serif"
    ctx.fillText("Seismic Zone", legendX + 25, legendY + 15)

    // Thermal zone
    ctx.strokeStyle = "rgba(255, 152, 0, 0.4)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(legendX + 10, legendY + 30, 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillText("Thermal Zone", legendX + 25, legendY + 35)

    // Blast radius
    ctx.strokeStyle = "rgba(255, 107, 53, 0.6)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(legendX + 10, legendY + 50, 8, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillText("Blast Radius", legendX + 25, legendY + 55)

    // Impact point
    ctx.fillStyle = "#ff6b35"
    ctx.beginPath()
    ctx.arc(legendX + 10, legendY + 70, 3, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = "#e8eaf6"
    ctx.fillText("Impact Point", legendX + 25, legendY + 75)

    // Draw coordinates
    ctx.fillStyle = "#9fa8da"
    ctx.font = "11px monospace"
    ctx.fillText(`Lat: ${latitude.toFixed(1)}°`, width - 150, 20)
    ctx.fillText(`Lon: ${longitude.toFixed(1)}°`, width - 150, 35)
    ctx.fillText(`Energy: ${impactEnergy.toFixed(2)} MT`, width - 150, 50)
  }, [asteroidSize, impactEnergy, latitude, longitude])

  return (
    <canvas
      ref={canvasRef}
      width={600}
      height={400}
      className="w-full h-full rounded-lg"
      style={{ maxWidth: "100%", height: "auto" }}
    />
  )
}
