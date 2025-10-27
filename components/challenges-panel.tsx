"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { CHALLENGES, checkChallengeCompletion, calculateScore } from "@/lib/gamification"
import { Trophy, Target, Zap } from "lucide-react"

interface ChallengesPanelProps {
  impactEnergy: number
  asteroidSize: number
  latitude: number
  longitude: number
  onChallengeComplete?: (challengeId: string, score: number) => void
}

export function ChallengesPanel({
  impactEnergy,
  asteroidSize,
  latitude,
  longitude,
  onChallengeComplete,
}: ChallengesPanelProps) {
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([])
  const [totalScore, setTotalScore] = useState(0)

  useEffect(() => {
    const completed: string[] = []
    let score = 0

    CHALLENGES.forEach((challenge) => {
      if (checkChallengeCompletion(challenge, impactEnergy, latitude, longitude)) {
        if (!completedChallenges.includes(challenge.id)) {
          completed.push(challenge.id)
          const challengeScore = calculateScore(impactEnergy, asteroidSize)
          score += challenge.reward + challengeScore
          onChallengeComplete?.(challenge.id, challenge.reward)
        }
      }
    })

    if (completed.length > 0) {
      setCompletedChallenges((prev) => [...new Set([...prev, ...completed])])
      setTotalScore((prev) => prev + score)
    }
  }, [impactEnergy, asteroidSize, latitude, longitude, completedChallenges, onChallengeComplete])

  return (
    <div className="space-y-4">
      <Card className="bg-gradient-to-br from-orange-400/10 to-yellow-400/10 border-orange-400/30 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-yellow-400" />
            <h3 className="text-lg font-bold text-white">Challenges</h3>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">Total Score</p>
            <p className="text-2xl font-bold text-yellow-400">{totalScore}</p>
          </div>
        </div>

        <div className="space-y-3">
          {CHALLENGES.map((challenge) => {
            const isCompleted = completedChallenges.includes(challenge.id)
            return (
              <div
                key={challenge.id}
                className={`p-3 rounded border transition-all ${
                  isCompleted
                    ? "bg-green-900/30 border-green-400/50"
                    : "bg-slate-800/50 border-slate-700/50 hover:border-orange-400/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-orange-400" />
                      <h4 className="font-semibold text-white text-sm">{challenge.title}</h4>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          challenge.difficulty === "easy"
                            ? "bg-green-900/50 text-green-300"
                            : challenge.difficulty === "medium"
                              ? "bg-yellow-900/50 text-yellow-300"
                              : "bg-red-900/50 text-red-300"
                        }`}
                      >
                        {challenge.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{challenge.objective}</p>
                  </div>
                  <div className="text-right">
                    {isCompleted ? (
                      <div className="flex items-center gap-1 text-green-400">
                        <Zap className="w-4 h-4" />
                        <span className="text-sm font-bold">+{challenge.reward}</span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">{challenge.reward} pts</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>
    </div>
  )
}
