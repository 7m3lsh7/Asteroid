// Mitigation strategy simulator for asteroid deflection and disruption
export type MitigationStrategy = "kinetic-impactor" | "gravity-tractor" | "nuclear" | "ion-beam" | "solar-sail"

export interface MitigationScenario {
  strategy: MitigationStrategy
  deflectionDelta: number // change in velocity in m/s
  timeToImpact: number // years until impact
  successProbability: number // 0-1
  cost: number // in billions USD
  technicalReadiness: number // 0-10 scale
  description: string
}

export interface DeflectionResult {
  originalImpactPoint: { latitude: number; longitude: number }
  deflectedImpactPoint: { latitude: number; longitude: number } | null
  velocityChange: number // m/s
  deflectionAngle: number // degrees
  missDistance: number // km
  success: boolean
  residualRisk: number // 0-1
}

// Kinetic impactor strategy
export function simulateKineticImpactor(
  timeToImpact: number,
  asteroidMass: number,
  impactorMass: number,
  impactorVelocity: number,
): MitigationScenario {
  // Momentum transfer: Δv = (m_impactor * v_impactor) / m_asteroid
  const velocityChange = (impactorMass * impactorVelocity) / asteroidMass

  // Success probability increases with more time
  const successProbability = Math.min(0.95, 0.5 + 0.1 * timeToImpact)

  // Cost decreases with more time (more preparation)
  const cost = 5 + 10 / Math.max(1, timeToImpact)

  return {
    strategy: "kinetic-impactor",
    deflectionDelta: velocityChange,
    timeToImpact,
    successProbability,
    cost,
    technicalReadiness: 8,
    description:
      "Launch a spacecraft to collide with the asteroid, transferring momentum. Most feasible near-term option.",
  }
}

// Gravity tractor strategy
export function simulateGravityTractor(
  timeToImpact: number,
  asteroidMass: number,
  tractorMass: number,
): MitigationScenario {
  // Gravitational force: F = G * m1 * m2 / r^2
  // Assuming 100m separation and 1 year operation
  const G = 6.6743e-11
  const distance = 100 // meters
  const operationTime = 365.25 * 24 * 3600 // seconds

  const force = (G * tractorMass * asteroidMass) / Math.pow(distance, 2)
  const acceleration = force / asteroidMass
  const velocityChange = acceleration * operationTime

  // Success probability is lower but increases with time
  const successProbability = Math.min(0.85, 0.3 + 0.08 * timeToImpact)

  // Cost is higher but more predictable
  const cost = 15 + 5 / Math.max(1, timeToImpact)

  return {
    strategy: "gravity-tractor",
    deflectionDelta: velocityChange,
    timeToImpact,
    successProbability,
    cost,
    technicalReadiness: 4,
    description:
      "Position a massive spacecraft near the asteroid to use gravity to slowly pull it off course. Requires significant lead time.",
  }
}

// Nuclear deflection strategy
export function simulateNuclearDeflection(
  timeToImpact: number,
  asteroidDiameter: number,
  yieldMegatons: number,
): MitigationScenario {
  // Energy transfer from nuclear explosion
  // Simplified: larger yield and smaller asteroid = larger deflection
  const velocityChange = (yieldMegatons * 100) / Math.max(0.1, asteroidDiameter)

  // Success probability is high but risky
  const successProbability = Math.min(0.9, 0.7 + 0.05 * timeToImpact)

  // Cost is moderate
  const cost = 8 + 3 / Math.max(1, timeToImpact)

  return {
    strategy: "nuclear",
    deflectionDelta: velocityChange,
    timeToImpact,
    successProbability,
    cost,
    technicalReadiness: 7,
    description:
      "Detonate a nuclear device near or on the asteroid to impart momentum. High risk but potentially effective.",
  }
}

// Ion beam strategy
export function simulateIonBeam(
  timeToImpact: number,
  asteroidMass: number,
  beamPower: number, // watts
): MitigationScenario {
  // Ion beam momentum transfer over time
  // Assuming 1 year of continuous operation
  const operationTime = 365.25 * 24 * 3600 // seconds
  const ionVelocity = 50000 // m/s (typical ion exhaust velocity)
  const massFlowRate = beamPower / (0.5 * Math.pow(ionVelocity, 2)) // kg/s

  const velocityChange = (massFlowRate * ionVelocity * operationTime) / asteroidMass

  // Success probability is moderate and increases with time
  const successProbability = Math.min(0.8, 0.4 + 0.12 * timeToImpact)

  // Cost is moderate
  const cost = 12 + 4 / Math.max(1, timeToImpact)

  return {
    strategy: "ion-beam",
    deflectionDelta: velocityChange,
    timeToImpact,
    successProbability,
    cost,
    technicalReadiness: 5,
    description:
      "Use a high-powered ion beam to ablate material from the asteroid surface, creating thrust. Requires extended operation.",
  }
}

// Solar sail strategy
export function simulateSolarSail(timeToImpact: number, asteroidDiameter: number): MitigationScenario {
  // Solar radiation pressure on reflective sail
  // Assuming 1 AU distance and 1 year operation
  const solarPressure = 4.6e-6 // N/m^2 at 1 AU
  const sailArea = Math.PI * Math.pow(asteroidDiameter / 2, 2) * 1e6 // m^2
  const force = solarPressure * sailArea
  const asteroidMass = (4 / 3) * Math.PI * Math.pow(asteroidDiameter / 2, 3) * 2700 // kg
  const acceleration = force / asteroidMass
  const operationTime = 365.25 * 24 * 3600 * timeToImpact // seconds
  const velocityChange = acceleration * operationTime

  // Success probability is low but increases significantly with time
  const successProbability = Math.min(0.75, 0.2 + 0.15 * timeToImpact)

  // Cost is low
  const cost = 3 + 1 / Math.max(1, timeToImpact)

  return {
    strategy: "solar-sail",
    deflectionDelta: velocityChange,
    timeToImpact,
    successProbability,
    cost,
    technicalReadiness: 3,
    description:
      "Deploy a reflective sail to use solar radiation pressure for gradual deflection. Most effective with decades of warning.",
  }
}

// Calculate deflection result
export function calculateDeflectionResult(
  originalLatitude: number,
  originalLongitude: number,
  velocityChange: number,
  originalVelocity: number,
  successProbability: number,
): DeflectionResult {
  const success = Math.random() < successProbability

  if (!success) {
    return {
      originalImpactPoint: { latitude: originalLatitude, longitude: originalLongitude },
      deflectedImpactPoint: null,
      velocityChange,
      deflectionAngle: 0,
      missDistance: 0,
      success: false,
      residualRisk: 1,
    }
  }

  // Calculate deflection angle
  const deflectionAngle = Math.atan2(velocityChange, originalVelocity) * (180 / Math.PI)

  // Estimate new impact point (simplified)
  const deflectionDistance = (velocityChange / originalVelocity) * 1000 // km
  const missDistance = deflectionDistance * Math.sin((deflectionAngle * Math.PI) / 180)

  // New impact point (simplified - just shift longitude)
  const deflectedLongitude = originalLongitude + missDistance / 111 // 111 km per degree

  return {
    originalImpactPoint: { latitude: originalLatitude, longitude: originalLongitude },
    deflectedImpactPoint: {
      latitude: originalLatitude,
      longitude: Math.max(-180, Math.min(180, deflectedLongitude)),
    },
    velocityChange,
    deflectionAngle,
    missDistance,
    success: true,
    residualRisk: 1 - successProbability,
  }
}

// Get all available mitigation strategies
export function getAvailableMitigationStrategies(
  timeToImpact: number,
  asteroidDiameter: number,
  asteroidMass: number,
  asteroidVelocity: number,
): MitigationScenario[] {
  return [
    simulateKineticImpactor(timeToImpact, asteroidMass, 1000, asteroidVelocity * 0.5),
    simulateGravityTractor(timeToImpact, asteroidMass, 10000),
    simulateNuclearDeflection(timeToImpact, asteroidDiameter, 100),
    simulateIonBeam(timeToImpact, asteroidMass, 1e8),
    simulateSolarSail(timeToImpact, asteroidDiameter),
  ]
}
