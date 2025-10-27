"use client"

import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

interface OrbitalVisualizationProps {
  asteroidSize: number
  velocity: number
  impactAngle: number
  latitude: number
  longitude: number
  progress: number
}

export default function OrbitalVisualization({
  asteroidSize,
  velocity,
  impactAngle,
  latitude,
  longitude,
  progress,
}: OrbitalVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const asteroidRef = useRef<THREE.Mesh | null>(null)
  const trailRef = useRef<THREE.Line | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!containerRef.current) return

    try {
      // Scene setup
      const scene = new THREE.Scene()
      sceneRef.current = scene
      scene.background = new THREE.Color(0x0a0e27)

      // Camera
      const width = containerRef.current.clientWidth
      const height = containerRef.current.clientHeight
      const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 10000)
      camera.position.set(0, 15, 20)
      camera.lookAt(0, 0, 0)

      // Renderer with optimizations
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" })
      renderer.setSize(width, height)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)) // limit pixel ratio for performance
      renderer.shadowMap.enabled = false // disable shadows for performance
      containerRef.current.appendChild(renderer.domElement)
      rendererRef.current = renderer

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
      scene.add(ambientLight)

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
      directionalLight.position.set(10, 10, 10)
      scene.add(directionalLight)

      // Earth
      const earthGeometry = new THREE.SphereGeometry(6.371, 64, 64)
      const earthMaterial = new THREE.MeshPhongMaterial({
        color: 0x2196f3,
        emissive: 0x1a5490,
        shininess: 5,
      })
      const earth = new THREE.Mesh(earthGeometry, earthMaterial)
      scene.add(earth)

      // Impact point marker
      const impactLat = (latitude * Math.PI) / 180
      const impactLon = (longitude * Math.PI) / 180
      const impactX = 6.371 * Math.cos(impactLat) * Math.cos(impactLon)
      const impactY = 6.371 * Math.sin(impactLat)
      const impactZ = 6.371 * Math.cos(impactLat) * Math.sin(impactLon)

      const markerGeometry = new THREE.SphereGeometry(0.3, 16, 16)
      const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xff6b35 })
      const marker = new THREE.Mesh(markerGeometry, markerMaterial)
      marker.position.set(impactX, impactY, impactZ)
      scene.add(marker)

      // Asteroid trajectory
      const trajectoryPoints: THREE.Vector3[] = []
      const startDistance = 30
      const angleRad = (impactAngle * Math.PI) / 180

      for (let i = 0; i <= 100; i++) {
        const t = i / 100
        const x = impactX + (startDistance - startDistance * t) * Math.cos(angleRad) * Math.cos(impactLon)
        const y = impactY + (startDistance - startDistance * t) * Math.sin(angleRad)
        const z = impactZ + (startDistance - startDistance * t) * Math.cos(angleRad) * Math.sin(impactLon)
        trajectoryPoints.push(new THREE.Vector3(x, y, z))
      }

      const trajectoryGeometry = new THREE.BufferGeometry().setFromPoints(trajectoryPoints)
      const trajectoryMaterial = new THREE.LineBasicMaterial({
        color: 0x00d4ff,
        linewidth: 2,
        transparent: true,
        opacity: 0.6,
      })
      const trajectory = new THREE.Line(trajectoryGeometry, trajectoryMaterial)
      scene.add(trajectory)

      // Asteroid
      const asteroidScale = Math.max(0.1, Math.min(1, asteroidSize / 1000))
      const asteroidGeometry = new THREE.IcosahedronGeometry(asteroidScale, 4)
      const asteroidMaterial = new THREE.MeshPhongMaterial({
        color: 0x8b7355,
        emissive: 0x4a3a2a,
        shininess: 10,
      })
      const asteroid = new THREE.Mesh(asteroidGeometry, asteroidMaterial)
      asteroidRef.current = asteroid
      scene.add(asteroid)

      // Trail
      const trailPoints: THREE.Vector3[] = []
      const trailGeometry = new THREE.BufferGeometry()
      const trailMaterial = new THREE.LineBasicMaterial({
        color: 0xff6b35,
        linewidth: 1,
        transparent: true,
        opacity: 0.8,
      })
      const trail = new THREE.Line(trailGeometry, trailMaterial)
      trailRef.current = trail
      scene.add(trail)

      setIsLoading(false)

      // Animation loop
      let animationFrameId: number
      const animate = () => {
        animationFrameId = requestAnimationFrame(animate)

        // Rotate Earth
        earth.rotation.y += 0.0001

        // Update asteroid position based on progress
        const t = progress / 100
        if (t <= 1) {
          const currentPoint = trajectoryPoints[Math.floor(t * trajectoryPoints.length)]
          if (currentPoint) {
            asteroid.position.copy(currentPoint)

            // Add to trail
            trailPoints.push(currentPoint.clone())
            if (trailPoints.length > 50) {
              trailPoints.shift()
            }
            trailGeometry.setFromPoints(trailPoints)
          }
        }

        // Rotate asteroid
        asteroid.rotation.x += 0.01
        asteroid.rotation.y += 0.015

        // Update camera to follow
        const cameraDistance = 25 + Math.sin(Date.now() * 0.0005) * 5
        camera.position.z = cameraDistance

        renderer.render(scene, camera)
      }

      animate()

      // Handle window resize
      const handleResize = () => {
        if (!containerRef.current) return
        const newWidth = containerRef.current.clientWidth
        const newHeight = containerRef.current.clientHeight
        camera.aspect = newWidth / newHeight
        camera.updateProjectionMatrix()
        renderer.setSize(newWidth, newHeight)
      }

      window.addEventListener("resize", handleResize)

      return () => {
        window.removeEventListener("resize", handleResize)
        cancelAnimationFrame(animationFrameId)
        renderer.dispose()
        earthGeometry.dispose()
        earthMaterial.dispose()
        markerGeometry.dispose()
        markerMaterial.dispose()
        asteroidGeometry.dispose()
        asteroidMaterial.dispose()
        trajectoryGeometry.dispose()
        trajectoryMaterial.dispose()
        trailGeometry.dispose()
        trailMaterial.dispose()
        containerRef.current?.removeChild(renderer.domElement)
      }
    } catch (error) {
      console.error("Error initializing 3D visualization:", error)
      setIsLoading(false)
    }
  }, [asteroidSize, velocity, impactAngle, latitude, longitude, progress])

  return (
    <div ref={containerRef} className="w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-800/50 backdrop-blur-sm">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-slate-400 text-sm">Loading visualization...</p>
          </div>
        </div>
      )}
    </div>
  )
}
