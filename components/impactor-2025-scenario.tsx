"use client"

import { useState } from "react"
import { getImpactor2025Data } from "@/lib/nasa-neo-api"
import { calculateImpactEnergy, calculateBlastZones } from "@/lib/orbital-mechanics"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface Impactor2025ScenarioProps {
  onScenarioSelect?: (scenario: any) => void
}

export function Impactor2025Scenario({ onScenarioSelect }: Impactor2025ScenarioProps) {
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  const impactorData = getImpactor2025Data()

  // Calculate impact metrics for Impactor-2025
  const diameter =
    (impactorData.diameter.kilometers.estimated_diameter_max +
      impactorData.diameter.kilometers.estimated_diameter_min) /
    2
  const velocity = impactorData.close_approach_data[0]?.relative_velocity.kilometers_per_second || 22.5
  const mass = (4 / 3) * Math.PI * Math.pow(diameter / 2, 3) * 2700 // kg

  const impactEnergy = calculateImpactEnergy(diameter, velocity)
  const blastZones = calculateBlastZones(impactEnergy.energyMegatons)

  const scenarios = [
    {
      id: "atlantic-impact",
      name: "Atlantic Ocean Impact",
      location: "North Atlantic, 40°N, 30°W",
      latitude: 40,
      longitude: -30,
      description: "Impact in the Atlantic Ocean near the Mid-Atlantic Ridge",
      consequences: [
        "Massive tsunami waves reaching 100+ meters",
        "Coastal flooding across Europe and North America",
        "Disruption of Atlantic shipping routes",
        "Potential for global tsunami propagation",
      ],
      affectedPopulation: 500000000,
      story:
        "A catastrophic impact in the Atlantic would trigger one of the largest tsunamis in recorded history. Coastal cities from New York to London would face unprecedented flooding.",
    },
    {
      id: "pacific-impact",
      name: "Pacific Ocean Impact",
      location: "North Pacific, 35°N, 140°E",
      latitude: 35,
      longitude: 140,
      description: "Impact in the Pacific Ocean near Japan",
      consequences: [
        "Devastating tsunami affecting Pacific Rim nations",
        "Japan, Philippines, and Indonesia severely impacted",
        "Disruption of major shipping lanes",
        "Potential for atmospheric effects across Asia",
      ],
      affectedPopulation: 800000000,
      story:
        "An impact near Japan would create a tsunami that could devastate the entire Pacific Rim, affecting over 800 million people across Asia and the Americas.",
    },
    {
      id: "land-impact-midwest",
      name: "North American Impact",
      location: "Central United States, 40°N, 95°W",
      latitude: 40,
      longitude: -95,
      description: "Impact in the central United States",
      consequences: [
        "Massive crater formation and ground shaking",
        "Widespread destruction across multiple states",
        "Atmospheric dust and ash blocking sunlight",
        "Agricultural collapse and food shortage",
      ],
      affectedPopulation: 300000000,
      story:
        "A land impact in the central US would create a crater 20+ km wide, destroying everything within hundreds of kilometers and triggering global climate effects.",
    },
    {
      id: "land-impact-europe",
      name: "European Impact",
      location: "Central Europe, 50°N, 15°E",
      latitude: 50,
      longitude: 15,
      description: "Impact in Central Europe",
      consequences: [
        "Destruction of major European cities",
        "Seismic waves affecting the entire continent",
        "Atmospheric effects reducing sunlight by 50%+",
        "Collapse of European agriculture",
      ],
      affectedPopulation: 600000000,
      story:
        "An impact in Central Europe would devastate the continent's most densely populated region, affecting hundreds of millions and potentially triggering a global crisis.",
    },
  ]

  const handleScenarioSelect = (scenario: any) => {
    setSelectedScenario(scenario.id)
    setShowDetails(true)
    if (onScenarioSelect) {
      onScenarioSelect({
        ...scenario,
        impactEnergy: impactEnergy.energyMegatons,
        blastRadius: blastZones.blastRadius,
        thermalRadius: blastZones.thermalRadius,
        seismicRadius: blastZones.seismicRadius,
        tsunamiRadius: blastZones.tsunamiRadius,
        seismicMagnitude: impactEnergy.seismicMagnitude,
      })
    }
  }

  const currentScenario = scenarios.find((s) => s.id === selectedScenario)

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-r from-slate-900 to-slate-800 border-orange-700">
        <CardHeader>
          <CardTitle className="text-orange-400 text-2xl">Impactor-2025: A Planetary Defense Scenario</CardTitle>
          <CardDescription className="text-slate-300">
            Explore realistic impact scenarios and their global consequences
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-slate-800 p-4 rounded border border-orange-700">
            <h3 className="font-semibold text-slate-100 mb-2">About Impactor-2025</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
              <div>
                <span className="text-slate-400">Diameter:</span>
                <span className="text-slate-100 ml-2 block">{diameter.toFixed(2)} km</span>
              </div>
              <div>
                <span className="text-slate-400">Velocity:</span>
                <span className="text-slate-100 ml-2 block">{velocity.toFixed(1)} km/s</span>
              </div>
              <div>
                <span className="text-slate-400">Impact Energy:</span>
                <span className="text-slate-100 ml-2 block">{impactEnergy.energyMegatons.toFixed(0)} MT</span>
              </div>
              <div>
                <span className="text-slate-400">Crater Diameter:</span>
                <span className="text-slate-100 ml-2 block">{impactEnergy.craterDiameter.toFixed(1)} km</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-slate-300">Select an Impact Scenario</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {scenarios.map((scenario) => (
                <button
                  key={scenario.id}
                  onClick={() => handleScenarioSelect(scenario)}
                  className={`text-left p-4 rounded border transition-all ${
                    selectedScenario === scenario.id
                      ? "bg-orange-900 border-orange-400 ring-2 ring-orange-400"
                      : "bg-slate-800 border-slate-700 hover:border-orange-400"
                  }`}
                >
                  <div className="font-semibold text-slate-100">{scenario.name}</div>
                  <div className="text-xs text-slate-400 mt-1">{scenario.location}</div>
                  <div className="text-xs text-slate-300 mt-2">{scenario.description}</div>
                  <div className="text-xs text-orange-400 mt-2">
                    Affected: {(scenario.affectedPopulation / 1000000).toFixed(0)}M people
                  </div>
                </button>
              ))}
            </div>
          </div>

          {showDetails && currentScenario && (
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-cyan-400 text-lg">{currentScenario.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-slate-700 p-3 rounded border-l-4 border-orange-400">
                  <p className="text-slate-100 italic">{currentScenario.story}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-slate-300">Immediate Consequences</h4>
                  <ul className="space-y-1">
                    {currentScenario.consequences.map((consequence, idx) => (
                      <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                        <span className="text-orange-400 mt-1">•</span>
                        <span>{consequence}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-700 p-3 rounded">
                    <div className="text-xs text-slate-400">Affected Population</div>
                    <div className="text-lg font-bold text-orange-400">
                      {(currentScenario.affectedPopulation / 1000000).toFixed(0)}M
                    </div>
                  </div>
                  <div className="bg-slate-700 p-3 rounded">
                    <div className="text-xs text-slate-400">Global Impact</div>
                    <div className="text-lg font-bold text-red-400">Severe</div>
                  </div>
                </div>

                <div className="bg-slate-700 p-3 rounded text-sm text-slate-300">
                  <p className="font-semibold mb-2">What Can We Do?</p>
                  <p>
                    With sufficient warning time, mitigation strategies like kinetic impactors or gravity tractors could
                    deflect Impactor-2025 away from Earth. The earlier we detect and act, the smaller the deflection
                    needed.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
