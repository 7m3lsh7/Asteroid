"use client"

import { Zap, Map, BookOpen, Gamepad2 } from "lucide-react"

interface DashboardProps {
  onNavigate: (page: string) => void
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const features = [
    {
      icon: Zap,
      title: "Quick Simulation",
      description: "Run asteroid impact scenarios with customizable parameters",
      action: "setup",
      color: "text-cyan-400",
    },
    {
      icon: Map,
      title: "Impact Mapping",
      description: "Visualize impact zones, craters, and seismic effects on Earth",
      action: "setup",
      color: "text-orange-400",
    },
    {
      icon: BookOpen,
      title: "Learn More",
      description: "Understand asteroid physics, impact dynamics, and mitigation strategies",
      action: "education",
      color: "text-cyan-400",
    },
    {
      icon: Gamepad2,
      title: "Defend Earth",
      description: "Challenge mode: deflect asteroids before impact",
      action: "setup",
      color: "text-orange-400",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl sm:text-6xl font-bold text-white mb-4 text-balance">
            Asteroid Impact <span className="text-cyan-400">Simulator</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto text-balance">
            Explore real asteroid impact scenarios using NASA NEO data. Understand the physics, visualize the
            consequences, and learn about planetary defense.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-cyan-400 mb-2">28,000+</div>
            <p className="text-slate-400">Near-Earth Objects Tracked</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-orange-400 mb-2">Real-time</div>
            <p className="text-slate-400">NASA Data Integration</p>
          </div>
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-6 text-center">
            <div className="text-3xl font-bold text-cyan-400 mb-2">3D + 2D</div>
            <p className="text-slate-400">Advanced Visualizations</p>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-white mb-12 text-center">Explore Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((feature, idx) => {
            const Icon = feature.icon
            return (
              <button
                key={idx}
                onClick={() => onNavigate(feature.action)}
                className="bg-slate-800 border border-slate-700 hover:border-cyan-400 rounded-lg p-8 text-left transition-all hover:shadow-lg hover:shadow-cyan-400/20 group"
              >
                <Icon className={`w-12 h-12 ${feature.color} mb-4 group-hover:scale-110 transition-transform`} />
                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                <p className="text-slate-400 mb-4">{feature.description}</p>
                <span className="inline-block text-cyan-400 font-semibold group-hover:translate-x-2 transition-transform">
                  Get Started →
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gradient-to-r from-cyan-400/10 to-orange-400/10 border border-cyan-400/30 rounded-lg p-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Explore?</h2>
          <p className="text-slate-400 mb-8 max-w-2xl mx-auto">
            Start by setting up your first asteroid impact scenario. Customize parameters and watch the simulation
            unfold in real-time.
          </p>
          <button
            onClick={() => onNavigate("setup")}
            className="bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-bold py-3 px-8 rounded-lg transition-colors"
          >
            Launch Simulator
          </button>
        </div>
      </section>
    </div>
  )
}
