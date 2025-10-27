"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

interface DataDashboardProps {
  impactEnergy: number
  blastRadius: number
  thermalRadius: number
  seismicRadius: number
  tsunamiRadius: number
  seismicMagnitude: number
  affectedPopulation?: number
  asteroidDiameter?: number
  asteroidVelocity?: number
}

export function DataDashboard({
  impactEnergy,
  blastRadius,
  thermalRadius,
  seismicRadius,
  tsunamiRadius,
  seismicMagnitude,
  affectedPopulation = 0,
  asteroidDiameter = 1,
  asteroidVelocity = 22.5,
}: DataDashboardProps) {
  const [energyComparison, setEnergyComparison] = useState<any[]>([])
  const [radiusData, setRadiusData] = useState<any[]>([])
  const [populationImpact, setPopulationImpact] = useState<any[]>([])

  useEffect(() => {
    // Energy comparison data (historical events)
    setEnergyComparison([
      { name: "Hiroshima", energy: 0.015, type: "Nuclear Bomb" },
      { name: "Tsar Bomba", energy: 50, type: "Nuclear Bomb" },
      { name: "Chicxulub", energy: 10000000, type: "Historical Impact" },
      { name: "Impactor-2025", energy: impactEnergy, type: "Current Scenario" },
    ])

    // Radius data
    setRadiusData([
      { zone: "Blast", radius: blastRadius, color: "#ef4444" },
      { zone: "Thermal", radius: thermalRadius, color: "#ff6b35" },
      { zone: "Seismic", radius: seismicRadius, color: "#a855f7" },
      { zone: "Tsunami", radius: tsunamiRadius, color: "#3b82f6" },
    ])

    // Population impact breakdown
    const blastPop = affectedPopulation * 0.4
    const thermalPop = affectedPopulation * 0.35
    const seismicPop = affectedPopulation * 0.15
    const tsunamiPop = affectedPopulation * 0.1

    setPopulationImpact([
      { name: "Blast Zone", value: blastPop, color: "#ef4444" },
      { name: "Thermal Zone", value: thermalPop, color: "#ff6b35" },
      { name: "Seismic Zone", value: seismicPop, color: "#a855f7" },
      { name: "Tsunami Zone", value: tsunamiPop, color: "#3b82f6" },
    ])
  }, [impactEnergy, blastRadius, thermalRadius, seismicRadius, tsunamiRadius, affectedPopulation])

  const riskLevel = impactEnergy > 1000 ? "Critical" : impactEnergy > 100 ? "High" : "Moderate"
  const riskColor =
    riskLevel === "Critical" ? "text-red-400" : riskLevel === "High" ? "text-orange-400" : "text-yellow-400"

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="pt-6">
            <div className="text-xs text-slate-400">Risk Level</div>
            <div className={`text-2xl font-bold ${riskColor}`}>{riskLevel}</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="pt-6">
            <div className="text-xs text-slate-400">Impact Energy</div>
            <div className="text-2xl font-bold text-cyan-400">{impactEnergy.toFixed(0)} MT</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="pt-6">
            <div className="text-xs text-slate-400">Seismic Magnitude</div>
            <div className="text-2xl font-bold text-purple-400">{seismicMagnitude.toFixed(1)}</div>
          </CardContent>
        </Card>
        <Card className="bg-slate-900 border-slate-700">
          <CardContent className="pt-6">
            <div className="text-xs text-slate-400">Affected Population</div>
            <div className="text-2xl font-bold text-orange-400">
              {affectedPopulation > 0 ? `${(affectedPopulation / 1000000).toFixed(0)}M` : "N/A"}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-cyan-400">Impact Zone Radii</CardTitle>
          <CardDescription className="text-slate-400">Extent of different impact effects</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={radiusData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis dataKey="zone" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                labelStyle={{ color: "#e2e8f0" }}
              />
              <Bar dataKey="radius" fill="#06b6d4" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-cyan-400">Energy Comparison</CardTitle>
          <CardDescription className="text-slate-400">
            Impactor-2025 vs historical events (logarithmic scale)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={energyComparison}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100, 116, 139, 0.2)" />
              <XAxis dataKey="name" stroke="#94a3b8" />
              <YAxis scale="log" stroke="#94a3b8" />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                labelStyle={{ color: "#e2e8f0" }}
              />
              <Legend />
              <Line type="monotone" dataKey="energy" stroke="#06b6d4" strokeWidth={2} dot={{ fill: "#06b6d4" }} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {affectedPopulation > 0 && (
        <Card className="bg-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="text-cyan-400">Population Impact Distribution</CardTitle>
            <CardDescription className="text-slate-400">Estimated affected population by impact zone</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={populationImpact}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${(value / 1000000).toFixed(0)}M`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {populationImpact.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                  labelStyle={{ color: "#e2e8f0" }}
                  formatter={(value) => `${(value / 1000000).toFixed(1)}M people`}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      <Card className="bg-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="text-cyan-400">Impact Metrics Summary</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="bg-slate-800 p-3 rounded border border-slate-700">
              <div className="text-xs text-slate-400">Asteroid Diameter</div>
              <div className="text-lg font-bold text-slate-100">{asteroidDiameter.toFixed(2)} km</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border border-slate-700">
              <div className="text-xs text-slate-400">Impact Velocity</div>
              <div className="text-lg font-bold text-slate-100">{asteroidVelocity.toFixed(1)} km/s</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border border-slate-700">
              <div className="text-xs text-slate-400">Blast Radius</div>
              <div className="text-lg font-bold text-red-400">{blastRadius.toFixed(0)} km</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border border-slate-700">
              <div className="text-xs text-slate-400">Thermal Radius</div>
              <div className="text-lg font-bold text-orange-400">{thermalRadius.toFixed(0)} km</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border border-slate-700">
              <div className="text-xs text-slate-400">Seismic Radius</div>
              <div className="text-lg font-bold text-purple-400">{seismicRadius.toFixed(0)} km</div>
            </div>
            <div className="bg-slate-800 p-3 rounded border border-slate-700">
              <div className="text-xs text-slate-400">Tsunami Radius</div>
              <div className="text-lg font-bold text-blue-400">{tsunamiRadius.toFixed(0)} km</div>
            </div>
          </div>

          <div className="bg-slate-800 p-4 rounded border border-slate-700 text-sm text-slate-300">
            <p className="font-semibold mb-2">Key Insights</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Impact energy equivalent to {(impactEnergy / 50).toFixed(0)} Tsar Bombas</li>
              <li>Seismic magnitude {seismicMagnitude.toFixed(1)} would trigger global earthquakes</li>
              <li>Blast zone extends {blastRadius.toFixed(0)} km from impact point</li>
              <li>Thermal radiation affects area up to {thermalRadius.toFixed(0)} km away</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
