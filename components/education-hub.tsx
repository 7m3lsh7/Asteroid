"use client"

import { useState } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Lightbulb, Zap, Globe, Trophy, Target } from "lucide-react"
import { CHALLENGES, ACHIEVEMENTS } from "@/lib/gamification"

export default function EducationHub() {
  const [activeTab, setActiveTab] = useState<"learn" | "challenges" | "achievements">("learn")

  const topics = [
    {
      icon: Zap,
      title: "Impact Physics",
      description: "Learn about kinetic energy, crater formation, and impact dynamics",
      content:
        "When an asteroid impacts Earth, its kinetic energy is converted into heat, sound, and seismic waves. The impact energy is calculated as E = 0.5 * m * v², where m is mass and v is velocity. Larger asteroids traveling at higher velocities release exponentially more energy.",
    },
    {
      icon: Globe,
      title: "Planetary Defense",
      description: "Explore strategies to detect and deflect potentially hazardous asteroids",
      content:
        "Planetary defense involves early detection of near-Earth objects, tracking their trajectories, and potentially deflecting them using kinetic impactors or gravity tractors. The earlier we detect a threat, the less energy is needed to deflect it.",
    },
    {
      icon: Lightbulb,
      title: "Asteroid Classification",
      description: "Understand different types of asteroids and their characteristics",
      content:
        "Asteroids are classified by composition (C-type carbonaceous, S-type silicate, M-type metallic), size, and orbital characteristics. Near-Earth Objects (NEOs) are those with orbits that bring them close to Earth. Currently, over 28,000 NEOs have been discovered.",
    },
    {
      icon: BookOpen,
      title: "Historical Impacts",
      description: "Discover famous asteroid impacts and their consequences",
      content:
        "The Chicxulub impact 66 million years ago caused the extinction of dinosaurs, releasing energy equivalent to billions of megatons. More recently, the Tunguska event in 1908 flattened 80 million trees in Siberia with an estimated 10-15 megaton explosion.",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold text-white mb-2">Education Hub</h1>
        <p className="text-slate-400 mb-8">Learn about asteroids, impacts, and planetary defense</p>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 flex-wrap">
          <Button
            onClick={() => setActiveTab("learn")}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === "learn"
                ? "bg-cyan-400 text-slate-950"
                : "bg-slate-800 text-white border border-slate-700 hover:border-cyan-400"
            }`}
          >
            <BookOpen className="w-4 h-4 mr-2 inline" />
            Learn
          </Button>
          <Button
            onClick={() => setActiveTab("challenges")}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === "challenges"
                ? "bg-cyan-400 text-slate-950"
                : "bg-slate-800 text-white border border-slate-700 hover:border-cyan-400"
            }`}
          >
            <Target className="w-4 h-4 mr-2 inline" />
            Challenges
          </Button>
          <Button
            onClick={() => setActiveTab("achievements")}
            className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
              activeTab === "achievements"
                ? "bg-cyan-400 text-slate-950"
                : "bg-slate-800 text-white border border-slate-700 hover:border-cyan-400"
            }`}
          >
            <Trophy className="w-4 h-4 mr-2 inline" />
            Achievements
          </Button>
        </div>

        {/* Learning Content */}
        {activeTab === "learn" && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {topics.map((topic, idx) => {
                const Icon = topic.icon
                return (
                  <Card
                    key={idx}
                    className="bg-slate-800 border-slate-700 p-6 hover:border-cyan-400 transition-colors cursor-pointer group"
                  >
                    <Icon className="w-10 h-10 text-cyan-400 mb-4 group-hover:scale-110 transition-transform" />
                    <h3 className="text-xl font-bold text-white mb-2">{topic.title}</h3>
                    <p className="text-slate-400 mb-4">{topic.description}</p>
                    <p className="text-sm text-slate-400 bg-slate-900 rounded p-3 border border-slate-700">
                      {topic.content}
                    </p>
                  </Card>
                )
              })}
            </div>

            {/* Key Formulas */}
            <Card className="bg-slate-800 border-slate-700 p-8">
              <h2 className="text-2xl font-bold text-white mb-6">Key Formulas</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-cyan-400 mb-2">Impact Energy</h3>
                  <p className="font-mono text-slate-400 bg-slate-900 rounded p-3 mb-2">E = 0.5 × m × v²</p>
                  <p className="text-sm text-slate-400">Where m = mass (kg), v = velocity (m/s)</p>
                </div>
                <div>
                  <h3 className="font-semibold text-orange-400 mb-2">Seismic Magnitude</h3>
                  <p className="font-mono text-slate-400 bg-slate-900 rounded p-3 mb-2">M = (2/3) × log₁₀(E) - 10.7</p>
                  <p className="text-sm text-slate-400">Where E = energy in ergs</p>
                </div>
                <div>
                  <h3 className="font-semibold text-cyan-400 mb-2">Crater Diameter</h3>
                  <p className="font-mono text-slate-400 bg-slate-900 rounded p-3 mb-2">D ≈ 0.1 × d</p>
                  <p className="text-sm text-slate-400">Where d = asteroid diameter (simplified)</p>
                </div>
                <div>
                  <h3 className="font-semibold text-orange-400 mb-2">Blast Radius</h3>
                  <p className="font-mono text-slate-400 bg-slate-900 rounded p-3 mb-2">R ≈ 2.2 × E^(1/3)</p>
                  <p className="text-sm text-slate-400">Where E = impact energy (megatons)</p>
                </div>
              </div>
            </Card>
          </>
        )}

        {/* Challenges */}
        {activeTab === "challenges" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-cyan-400/10 to-orange-400/10 border border-cyan-400/30 rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Challenge Mode</h2>
              <p className="text-slate-400">
                Complete challenges to earn points and unlock achievements. Each challenge has specific objectives and
                difficulty levels.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {CHALLENGES.map((challenge) => (
                <Card
                  key={challenge.id}
                  className="bg-slate-800 border-slate-700 p-6 hover:border-cyan-400 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-white">{challenge.title}</h3>
                      <p className="text-sm text-slate-400">{challenge.description}</p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        challenge.difficulty === "easy"
                          ? "bg-green-500/20 text-green-400"
                          : challenge.difficulty === "medium"
                            ? "bg-yellow-500/20 text-yellow-400"
                            : "bg-red-500/20 text-red-400"
                      }`}
                    >
                      {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-400 mb-4 bg-slate-900 rounded p-3 border border-slate-700">
                    {challenge.objective}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-orange-400" />
                      <span className="font-bold text-orange-400">{challenge.reward} points</span>
                    </div>
                    <Button className="bg-cyan-400 hover:bg-cyan-500 text-slate-950 font-semibold px-4 py-2 rounded-lg">
                      Start Challenge
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Achievements */}
        {activeTab === "achievements" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-cyan-400/10 to-orange-400/10 border border-cyan-400/30 rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Achievements</h2>
              <p className="text-slate-400">
                Unlock achievements by completing simulations and challenges. Each achievement represents a milestone in
                your asteroid impact expertise.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ACHIEVEMENTS.map((achievement) => (
                <Card
                  key={achievement.id}
                  className={`p-6 transition-all ${
                    achievement.unlocked
                      ? "bg-gradient-to-br from-cyan-400/10 to-orange-400/10 border-cyan-400/30"
                      : "bg-slate-800 border-slate-700 opacity-60"
                  }`}
                >
                  <div className="text-4xl mb-3">{achievement.icon}</div>
                  <h3 className="text-lg font-bold text-white mb-1">{achievement.name}</h3>
                  <p className="text-sm text-slate-400 mb-4">{achievement.description}</p>
                  {achievement.unlocked && achievement.unlockedAt && (
                    <p className="text-xs text-cyan-400 font-semibold">
                      Unlocked: {new Date(achievement.unlockedAt).toLocaleDateString()}
                    </p>
                  )}
                  {!achievement.unlocked && <p className="text-xs text-slate-400">Locked</p>}
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
