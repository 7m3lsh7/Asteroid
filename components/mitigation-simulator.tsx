"use client"

import { useState } from "react"
import {
  getAvailableMitigationStrategies,
  calculateDeflectionResult,
  type MitigationScenario,
  type DeflectionResult,
} from "@/lib/mitigation-strategies"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface MitigationSimulatorProps {
  asteroidDiameter: number
  asteroidVelocity: number
  asteroidMass: number
  impactLatitude: number
  impactLongitude: number
  timeToImpact?: number
}

export function MitigationSimulator({
  asteroidDiameter,
  asteroidVelocity,
  asteroidMass,
  impactLatitude,
  impactLongitude,
  timeToImpact = 5,
}: MitigationSimulatorProps) {
  const [strategies, setStrategies] = useState<MitigationScenario[]>([])
  const [selectedStrategy, setSelectedStrategy] = useState<MitigationScenario | null>(null)
  const [deflectionResult, setDeflectionResult] = useState<DeflectionResult | null>(null)
  const [loading, setLoading] = useState(false)

  const loadStrategies = () => {
    setLoading(true)
    const availableStrategies = getAvailableMitigationStrategies(
      timeToImpact,
      asteroidDiameter,
      asteroidMass,
      asteroidVelocity,
    )
    setStrategies(availableStrategies)
    setSelectedStrategy(availableStrategies[0])
    setDeflectionResult(null)
    setLoading(false)
  }

  const simulateDeflection = () => {
    if (!selectedStrategy) return

    const result = calculateDeflectionResult(
      impactLatitude,
      impactLongitude,
      selectedStrategy.deflectionDelta,
      asteroidVelocity * 1000,
      selectedStrategy.successProbability,
    )
    setDeflectionResult(result)
  }

  return (
    <div className="space-y-4">
      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-orange-400">Mitigation Strategy Simulator</CardTitle>
          <CardDescription className="text-slate-400">Evaluate deflection and disruption strategies</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {strategies.length === 0 ? (
            <Button onClick={loadStrategies} disabled={loading} className="w-full bg-orange-500 hover:bg-orange-600">
              {loading ? "Loading..." : "Load Available Strategies"}
            </Button>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-sm font-semibold text-slate-300">Available Strategies</h3>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {strategies.map((strategy) => (
                      <button
                        key={strategy.strategy}
                        onClick={() => {
                          setSelectedStrategy(strategy)
                          setDeflectionResult(null)
                        }}
                        className={`w-full text-left p-3 rounded border transition-colors ${
                          selectedStrategy?.strategy === strategy.strategy
                            ? "bg-orange-900 border-orange-400"
                            : "bg-slate-800 border-slate-700 hover:border-orange-400"
                        }`}
                      >
                        <div className="font-semibold text-slate-100 capitalize">
                          {strategy.strategy.replace("-", " ")}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">{strategy.description}</div>
                        <div className="text-xs text-slate-300 mt-2 space-y-1">
                          <div>Success: {(strategy.successProbability * 100).toFixed(0)}%</div>
                          <div>Cost: ${strategy.cost.toFixed(1)}B</div>
                          <div>Readiness: {strategy.technicalReadiness}/10</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {selectedStrategy && (
                  <div className="space-y-3 bg-slate-800 p-4 rounded border border-slate-700">
                    <h3 className="text-sm font-semibold text-slate-300">Strategy Details</h3>
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="text-slate-400">Velocity Change:</span>
                        <span className="text-slate-100 ml-2">{selectedStrategy.deflectionDelta.toFixed(2)} m/s</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Success Probability:</span>
                        <span className="text-slate-100 ml-2">
                          {(selectedStrategy.successProbability * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Estimated Cost:</span>
                        <span className="text-slate-100 ml-2">${selectedStrategy.cost.toFixed(1)} Billion</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Technical Readiness:</span>
                        <span className="text-slate-100 ml-2">{selectedStrategy.technicalReadiness}/10</span>
                      </div>
                      <div>
                        <span className="text-slate-400">Time to Impact:</span>
                        <span className="text-slate-100 ml-2">{selectedStrategy.timeToImpact} years</span>
                      </div>
                    </div>

                    <Button onClick={simulateDeflection} className="w-full mt-4 bg-orange-500 hover:bg-orange-600">
                      Simulate Deflection
                    </Button>
                  </div>
                )}
              </div>

              {deflectionResult && (
                <Card className="bg-slate-800 border-slate-700">
                  <CardHeader>
                    <CardTitle className="text-cyan-400 text-base">Deflection Result</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {deflectionResult.success ? (
                      <>
                        <div className="p-3 bg-green-900 border border-green-700 rounded">
                          <p className="text-green-300 font-semibold">Deflection Successful!</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span className="text-slate-400">Original Impact:</span>
                            <div className="text-slate-100">
                              {deflectionResult.originalImpactPoint.latitude.toFixed(2)}°,{" "}
                              {deflectionResult.originalImpactPoint.longitude.toFixed(2)}°
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-400">Deflected Impact:</span>
                            <div className="text-slate-100">
                              {deflectionResult.deflectedImpactPoint?.latitude.toFixed(2)}°,{" "}
                              {deflectionResult.deflectedImpactPoint?.longitude.toFixed(2)}°
                            </div>
                          </div>
                          <div>
                            <span className="text-slate-400">Miss Distance:</span>
                            <div className="text-slate-100">{deflectionResult.missDistance.toFixed(0)} km</div>
                          </div>
                          <div>
                            <span className="text-slate-400">Deflection Angle:</span>
                            <div className="text-slate-100">{deflectionResult.deflectionAngle.toFixed(2)}°</div>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="p-3 bg-red-900 border border-red-700 rounded">
                        <p className="text-red-300 font-semibold">Deflection Failed</p>
                        <p className="text-red-200 text-sm mt-1">The strategy did not achieve sufficient deflection.</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
