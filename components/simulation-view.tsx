"use client"

import { useEffect, useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw } from "lucide-react"
import { Earth3DMap } from "@/components/3d-earth-map"
import { ChallengesPanel } from "@/components/challenges-panel"
import { generateSimulationFrames, type SimulationFrame } from "@/lib/simulation-engine"

interface SimulationViewProps {
  data: any
  onComplete: (results: any) => void
}

export default function SimulationView({ data, onComplete }: SimulationViewProps) {
  const [isPlaying, setIsPlaying] = useState(true)
  const [progress, setProgress] = useState(0)
  const [time, setTime] = useState(0)
  const [currentFrame, setCurrentFrame] = useState<SimulationFrame | null>(null)
  const [frames] = useState(() => generateSimulationFrames(data, 100))
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([])

  useEffect(() => {
    if (!isPlaying) return

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false)
          return 100
        }
        return prev + 1
      })
      setTime((prev) => prev + 0.1)
    }, 50)

    return () => clearInterval(interval)
  }, [isPlaying])

  useEffect(() => {
    const frameIndex = Math.floor((progress / 100) * (frames.length - 1))
    setCurrentFrame(frames[frameIndex])
  }, [progress, frames])

  const handleComplete = () => {
    onComplete({
      ...data,
      simulationTime: time,
      completed: true,
      completedChallenges,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-white mb-8">Simulation Running</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* 3D Visualization */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800 border-slate-700 p-0 aspect-video overflow-hidden rounded-lg">
              <Earth3DMap
                impactLatitude={data.latitude}
                impactLongitude={data.longitude}
                blastRadius={data.blastRadius || 10}
                thermalRadius={data.thermalRadius || 20}
                progress={progress}
              />
            </Card>

            {/* Controls */}
            <div className="flex gap-4 mt-6">
              <Button
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex-1 bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-bold py-2 rounded-lg flex items-center justify-center gap-2"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isPlaying ? "Pause" : "Play"}
              </Button>
              <Button
                onClick={() => {
                  setProgress(0)
                  setTime(0)
                  setIsPlaying(true)
                }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold py-2 rounded-lg flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </Button>
            </div>
          </div>

          {/* Metrics and Challenges */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="bg-slate-800 border-slate-700 p-6">
              <p className="text-sm text-slate-400 mb-2">Simulation Time</p>
              <p className="text-3xl font-bold text-cyan-400">{time.toFixed(1)}s</p>
            </Card>

            <Card className="bg-slate-800 border-slate-700 p-6">
              <p className="text-sm text-slate-400 mb-2">Progress</p>
              <div className="w-full bg-slate-900 rounded-full h-2 mb-2">
                <div
                  className="bg-gradient-to-r from-cyan-400 to-orange-400 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-lg font-bold text-orange-400">{progress}%</p>
            </Card>

            {currentFrame && (
              <>
                <Card className="bg-slate-800 border-slate-700 p-6">
                  <p className="text-sm text-slate-400 mb-2">Altitude</p>
                  <p className="text-2xl font-bold text-cyan-400">{currentFrame.asteroidAltitude.toFixed(1)}km</p>
                </Card>

                <Card className="bg-slate-800 border-slate-700 p-6">
                  <p className="text-sm text-slate-400 mb-2">Temperature</p>
                  <p className="text-2xl font-bold text-orange-400">{currentFrame.temperature.toFixed(0)}K</p>
                </Card>

                <Card className="bg-slate-800 border-slate-700 p-6">
                  <p className="text-sm text-slate-400 mb-2">Energy Released</p>
                  <p className="text-2xl font-bold text-cyan-400">{currentFrame.energyReleased.toFixed(1)}%</p>
                </Card>
              </>
            )}

            <Card className="bg-slate-800 border-slate-700 p-6">
              <h3 className="font-semibold text-white mb-3">Parameters</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Size:</span>
                  <span className="text-white font-mono">{data.asteroidSize}m</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Velocity:</span>
                  <span className="text-white font-mono">{data.velocity} km/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Angle:</span>
                  <span className="text-white font-mono">{data.impactAngle}°</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Energy:</span>
                  <span className="text-white font-mono">{data.impactEnergy.toFixed(2)} MT</span>
                </div>
              </div>
            </Card>

            {/* Challenges */}
            <ChallengesPanel
              impactEnergy={data.impactEnergy}
              asteroidSize={data.asteroidSize}
              latitude={data.latitude}
              longitude={data.longitude}
              onChallengeComplete={(id) => {
                setCompletedChallenges((prev) => [...new Set([...prev, id])])
              }}
            />

            {progress === 100 && (
              <Button
                onClick={handleComplete}
                className="w-full bg-orange-400 hover:bg-orange-500 text-slate-950 font-bold py-3 rounded-lg"
              >
                View Results
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
