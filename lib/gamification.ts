/**
 * Gamification System for Asteroid Impact Simulator
 */

export interface Achievement {
  id: string
  name: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt?: Date
}

export interface Challenge {
  id: string
  title: string
  description: string
  objective: string
  difficulty: "easy" | "medium" | "hard"
  targetEnergy?: number
  targetCrater?: number
  timeLimit?: number
  reward: number
}

export interface UserScore {
  totalScore: number
  challengesCompleted: number
  achievements: Achievement[]
  bestImpact: number
  totalSimulations: number
}

// Predefined achievements
export const ACHIEVEMENTS: Achievement[] = [
  {
    id: "first-impact",
    name: "First Impact",
    description: "Complete your first asteroid impact simulation",
    icon: "🎯",
    unlocked: false,
  },
  {
    id: "mega-impact",
    name: "Mega Impact",
    description: "Create an impact with over 1000 megatons of energy",
    icon: "💥",
    unlocked: false,
  },
  {
    id: "precision-strike",
    name: "Precision Strike",
    description: "Hit a specific target location within 100km",
    icon: "🎪",
    unlocked: false,
  },
  {
    id: "asteroid-expert",
    name: "Asteroid Expert",
    description: "Complete 10 simulations",
    icon: "🔬",
    unlocked: false,
  },
  {
    id: "planetary-defender",
    name: "Planetary Defender",
    description: "Successfully deflect an asteroid in challenge mode",
    icon: "🛡️",
    unlocked: false,
  },
  {
    id: "climate-scientist",
    name: "Climate Scientist",
    description: "Learn about all climate effects in the education hub",
    icon: "🌍",
    unlocked: false,
  },
]

// Predefined challenges
export const CHALLENGES: Challenge[] = [
  {
    id: "small-asteroid",
    title: "Small Asteroid",
    description: "Simulate a small asteroid impact",
    objective: "Create an impact with 10-50 megatons of energy",
    difficulty: "easy",
    targetEnergy: 30,
    reward: 100,
  },
  {
    id: "medium-impact",
    title: "Medium Impact",
    description: "Simulate a medium-sized asteroid impact",
    objective: "Create an impact with 100-500 megatons of energy",
    difficulty: "medium",
    targetEnergy: 300,
    reward: 250,
  },
  {
    id: "extinction-event",
    title: "Extinction Event",
    description: "Simulate a large asteroid impact",
    objective: "Create an impact with over 1000 megatons of energy",
    difficulty: "hard",
    targetEnergy: 1500,
    reward: 500,
  },
  {
    id: "precision-targeting",
    title: "Precision Targeting",
    description: "Hit a specific location on Earth",
    objective: "Impact within 100km of target coordinates (40°N, 74°W)",
    difficulty: "medium",
    reward: 300,
  },
  {
    id: "ocean-impact",
    title: "Ocean Impact",
    description: "Create a tsunami-generating impact",
    objective: "Impact in ocean with over 500 megatons of energy",
    difficulty: "hard",
    reward: 400,
  },
]

/**
 * Calculate score based on impact parameters
 */
export function calculateScore(impactEnergy: number, asteroidSize: number, accuracy = 1): number {
  const energyScore = Math.log10(impactEnergy + 1) * 100
  const sizeScore = Math.log10(asteroidSize + 1) * 50
  const accuracyBonus = accuracy * 50

  return Math.floor(energyScore + sizeScore + accuracyBonus)
}

/**
 * Check if challenge is completed
 */
export function checkChallengeCompletion(
  challenge: Challenge,
  impactEnergy: number,
  latitude: number,
  longitude: number,
): boolean {
  switch (challenge.id) {
    case "small-asteroid":
      return impactEnergy >= 10 && impactEnergy <= 50
    case "medium-impact":
      return impactEnergy >= 100 && impactEnergy <= 500
    case "extinction-event":
      return impactEnergy >= 1000
    case "precision-targeting":
      // Target: 40°N, 74°W (New York area)
      const targetLat = 40
      const targetLon = -74
      const distance = Math.sqrt(Math.pow(latitude - targetLat, 2) + Math.pow(longitude - targetLon, 2))
      return distance <= 5 // within 5 degrees
    case "ocean-impact":
      // Simplified: assume 70% chance of ocean impact
      return impactEnergy >= 500
    default:
      return false
  }
}

/**
 * Unlock achievement
 */
export function unlockAchievement(achievements: Achievement[], achievementId: string): Achievement[] {
  return achievements.map((achievement) => {
    if (achievement.id === achievementId && !achievement.unlocked) {
      return {
        ...achievement,
        unlocked: true,
        unlockedAt: new Date(),
      }
    }
    return achievement
  })
}

/**
 * Check achievements based on simulation results
 */
export function checkAchievements(
  currentAchievements: Achievement[],
  impactEnergy: number,
  totalSimulations: number,
): Achievement[] {
  let achievements = [...currentAchievements]

  // First Impact
  if (totalSimulations === 1) {
    achievements = unlockAchievement(achievements, "first-impact")
  }

  // Mega Impact
  if (impactEnergy > 1000) {
    achievements = unlockAchievement(achievements, "mega-impact")
  }

  // Asteroid Expert
  if (totalSimulations >= 10) {
    achievements = unlockAchievement(achievements, "asteroid-expert")
  }

  return achievements
}

/**
 * Get user statistics
 */
export function getUserStats(
  totalScore: number,
  challengesCompleted: number,
  achievements: Achievement[],
  bestImpact: number,
  totalSimulations: number,
): UserScore {
  return {
    totalScore,
    challengesCompleted,
    achievements,
    bestImpact,
    totalSimulations,
  }
}
