"use client"

import { useState } from "react"
import Navigation from "@/components/navigation"
import Dashboard from "@/components/dashboard"
import ScenarioSetup from "@/components/scenario-setup"
import SimulationView from "@/components/simulation-view"
import ResultsView from "@/components/results-view"
import EducationHub from "@/components/education-hub"

type Page = "home" | "setup" | "simulation" | "results" | "education"

export default function Home() {
  const [currentPage, setCurrentPage] = useState<Page>("home")
  const [simulationData, setSimulationData] = useState(null)

  const renderPage = () => {
    switch (currentPage) {
      case "setup":
        return (
          <ScenarioSetup
            onSimulate={(data) => {
              setSimulationData(data)
              setCurrentPage("simulation")
            }}
          />
        )
      case "simulation":
        return (
          <SimulationView
            data={simulationData}
            onComplete={(results) => {
              setSimulationData(results)
              setCurrentPage("results")
            }}
          />
        )
      case "results":
        return <ResultsView data={simulationData} />
      case "education":
        return <EducationHub />
      default:
        return <Dashboard onNavigate={setCurrentPage} />
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      <main className="pt-16">{renderPage()}</main>
    </div>
  )
}
