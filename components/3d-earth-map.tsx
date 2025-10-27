"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

interface Earth3DMapProps {
  impactLatitude: number
  impactLongitude: number
  blastRadius: number
  thermalRadius: number
  progress: number
}

export function Earth3DMap({ impactLatitude, impactLongitude, blastRadius, thermalRadius, progress }: Earth3DMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<THREE.Scene | null>(null)
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null)
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null)
  const earthRef = useRef<THREE.Mesh | null>(null)
  const impactMarkerRef = useRef<THREE.Mesh | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    // Scene setup
    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 10000)
    camera.position.z = 2.5
    cameraRef.current = camera

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setClearColor(0x000000, 0.1)
    containerRef.current.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Create Earth
    const geometry = new THREE.SphereGeometry(1, 64, 64)
    const canvas = document.createElement("canvas")
    canvas.width = 2048
    canvas.height = 1024

    const ctx = canvas.getContext("2d")
    if (ctx) {
      // Blue ocean
      ctx.fillStyle = "#1e40af"
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Green continents (simplified)
      ctx.fillStyle = "#15803d"
      // North America
      ctx.fillRect(200, 300, 300, 200)
      // South America
      ctx.fillRect(350, 500, 150, 200)
      // Europe
      ctx.fillRect(800, 250, 200, 150)
      // Africa
      ctx.fillRect(900, 400, 250, 300)
      // Asia
      ctx.fillRect(1200, 200, 600, 400)
      // Australia
      ctx.fillRect(1600, 600, 150, 150)
    }

    const texture = new THREE.CanvasTexture(canvas)
    const material = new THREE.MeshPhongMaterial({ map: texture })
    const earth = new THREE.Mesh(geometry, material)
    scene.add(earth)
    earthRef.current = earth

    // Add lighting
    const light = new THREE.DirectionalLight(0xffffff, 1)
    light.position.set(5, 3, 5)
    scene.add(light)

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
    scene.add(ambientLight)

    // Create impact marker
    const markerGeometry = new THREE.SphereGeometry(0.05, 32, 32)
    const markerMaterial = new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
    const impactMarker = new THREE.Mesh(markerGeometry, markerMaterial)

    // Convert lat/lon to 3D position on sphere
    const lat = (impactLatitude * Math.PI) / 180
    const lon = (impactLongitude * Math.PI) / 180
    impactMarker.position.x = Math.cos(lat) * Math.cos(lon)
    impactMarker.position.y = Math.sin(lat)
    impactMarker.position.z = Math.cos(lat) * Math.sin(lon)
    impactMarker.position.multiplyScalar(1.01)

    scene.add(impactMarker)
    impactMarkerRef.current = impactMarker

    // Add blast radius visualization
    const blastGeometry = new THREE.SphereGeometry(1.01, 64, 64)
    const blastMaterial = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: Math.min(progress / 100, 0.3),
      wireframe: true,
    })
    const blastSphere = new THREE.Mesh(blastGeometry, blastMaterial)
    scene.add(blastSphere)

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate)

      if (earthRef.current) {
        earthRef.current.rotation.y += 0.0001
      }

      if (impactMarkerRef.current) {
        impactMarkerRef.current.scale.set(1 + progress / 200, 1 + progress / 200, 1 + progress / 200)
      }

      renderer.render(scene, camera)
    }

    animate()

    // Handle resize
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current || !cameraRef.current) return
      const width = containerRef.current.clientWidth
      const height = containerRef.current.clientHeight
      cameraRef.current.aspect = width / height
      cameraRef.current.updateProjectionMatrix()
      rendererRef.current.setSize(width, height)
    }

    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      renderer.dispose()
      containerRef.current?.removeChild(renderer.domElement)
    }
  }, [impactLatitude, impactLongitude, progress])

  return <div ref={containerRef} className="w-full h-full" />
}
