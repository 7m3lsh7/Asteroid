/**
 * Asteroid Impact Simulation Engine
 * Calculates realistic impact effects based on asteroid parameters
 */

export interface AsteroidParameters {
  asteroidSize: number // meters
  velocity: number // km/s
  impactAngle: number // degrees
  latitude: number // degrees
  longitude: number // degrees
}

export interface ImpactResults {
  impactEnergy: number // megatons
  craterDiameter: number // meters
  craterDepth: number // meters
  blastRadius: number // kilometers
  thermalRadius: number // kilometers
  seismicMagnitude: number // Richter scale
  ejectaVolume: number // cubic kilometers
  tsunamiHeight: number // meters (if ocean impact)
  atmosphericDust: number // megatons
  globalTemperatureChange: number // degrees Celsius
  isOceanImpact: boolean
}

export interface SimulationFrame {
  time: number // seconds
  asteroidAltitude: number // kilometers
  asteroidVelocity: number // km/s
  temperature: number // Kelvin
  pressure: number // atmospheres
  energyReleased: number // percentage
}

// Constants
const EARTH_RADIUS = 6371 // km
const ASTEROID_DENSITY = 2700 // kg/m³
const IMPACT_VELOCITY_FACTOR = 1.5 // velocity multiplier for impact effects

/**
 * Calculate impact energy using kinetic energy formula
 */
export function calculateImpactEnergy(params: AsteroidParameters): number {
  const radius = params.asteroidSize / 2
  const volume = (4 / 3) * Math.PI * Math.pow(radius, 3)
  const mass = volume * ASTEROID_DENSITY // kg
  const velocityMs = params.velocity * 1000 // convert km/s to m/s
  const energyJoules = 0.5 * mass * Math.pow(velocityMs, 2)
  const energyMegatons = energyJoules / 4.184e15 // 1 megaton = 4.184e15 joules
  return energyMegatons
}

/**
 * Calculate crater diameter using empirical scaling laws
 */
export function calculateCraterDiameter(asteroidSize: number, impactEnergy: number): number {
  // Crater diameter scales with impact energy
  // D ≈ 0.1 * d for simple craters, more complex for larger impacts
  const simpleCrater = asteroidSize * 0.1
  const complexCrater = Math.pow(impactEnergy, 0.33) * 2.5
  return Math.max(simpleCrater, complexCrater)
}

/**
 * Calculate crater depth
 */
export function calculateCraterDepth(craterDiameter: number): number {
  // Depth is typically 0.2-0.3 of diameter for simple craters
  return craterDiameter * 0.25
}

/**
 * Calculate blast radius based on impact energy
 */
export function calculateBlastRadius(impactEnergy: number): number {
  // Blast radius scales with cube root of energy
  // R ≈ 2.2 * E^(1/3) for surface impacts
  return 2.2 * Math.pow(impactEnergy, 1 / 3)
}

/**
 * Calculate thermal radiation radius
 */
export function calculateThermalRadius(impactEnergy: number): number {
  // Thermal radiation extends further than blast
  return calculateBlastRadius(impactEnergy) * 1.5
}

/**
 * Calculate seismic magnitude using energy-magnitude relationship
 */
export function calculateSeismicMagnitude(impactEnergy: number): number {
  // Richter scale: M = (2/3) * log10(E) - 10.7
  // where E is energy in ergs
  const energyErgs = impactEnergy * 1e15 * 1e7 // convert megatons to ergs
  return (2 / 3) * Math.log10(energyErgs) - 10.7
}

/**
 * Calculate ejecta volume
 */
export function calculateEjectaVolume(craterDiameter: number, craterDepth: number): number {
  // Ejecta volume is roughly the crater volume
  const craterVolume = Math.PI * Math.pow(craterDiameter / 2, 2) * craterDepth
  return craterVolume / 1e9 // convert to cubic kilometers
}

/**
 * Calculate tsunami height for ocean impacts
 */
export function calculateTsunamiHeight(impactEnergy: number, isOceanImpact: boolean, latitude: number): number {
  if (!isOceanImpact) return 0

  // Tsunami height depends on impact energy and ocean depth
  // Simplified: height scales with energy
  const baseHeight = Math.pow(impactEnergy, 0.4) * 5

  // Latitude affects tsunami propagation
  const latitudeFactor = Math.cos((latitude * Math.PI) / 180)

  return baseHeight * Math.abs(latitudeFactor)
}

/**
 * Calculate atmospheric dust and climate effects
 */
export function calculateAtmosphericEffects(
  ejectaVolume: number,
  impactEnergy: number,
): { dust: number; temperatureChange: number } {
  // Dust mass is fraction of ejecta
  const dustMass = ejectaVolume * 0.3 // 30% of ejecta becomes fine dust

  // Temperature change from dust blocking sunlight
  // Simplified: larger impacts cause more cooling
  const temperatureChange = -Math.pow(impactEnergy, 0.3) * 0.5

  return {
    dust: dustMass,
    temperatureChange,
  }
}

/**
 * Determine if impact is in ocean
 */
export function isOceanImpact(latitude: number, longitude: number): boolean {
  // Simplified: oceans cover ~71% of Earth
  // This is a rough approximation
  const oceanCoverage = 0.71
  return Math.random() < oceanCoverage
}

/**
 * Calculate all impact results
 */
export function calculateImpactResults(params: AsteroidParameters): ImpactResults {
  const impactEnergy = calculateImpactEnergy(params)
  const craterDiameter = calculateCraterDiameter(params.asteroidSize, impactEnergy)
  const craterDepth = calculateCraterDepth(craterDiameter)
  const blastRadius = calculateBlastRadius(impactEnergy)
  const thermalRadius = calculateThermalRadius(impactEnergy)
  const seismicMagnitude = calculateSeismicMagnitude(impactEnergy)
  const ejectaVolume = calculateEjectaVolume(craterDiameter, craterDepth)
  const oceanImpact = isOceanImpact(params.latitude, params.longitude)
  const tsunamiHeight = calculateTsunamiHeight(impactEnergy, oceanImpact, params.latitude)
  const { dust, temperatureChange } = calculateAtmosphericEffects(ejectaVolume, impactEnergy)

  return {
    impactEnergy,
    craterDiameter,
    craterDepth,
    blastRadius,
    thermalRadius,
    seismicMagnitude,
    ejectaVolume,
    tsunamiHeight,
    atmosphericDust: dust,
    globalTemperatureChange: temperatureChange,
    isOceanImpact: oceanImpact,
  }
}

/**
 * Generate simulation frames for animation
 */
export function generateSimulationFrames(params: AsteroidParameters, totalFrames = 100): SimulationFrame[] {
  const frames: SimulationFrame[] = []
  const impactEnergy = calculateImpactEnergy(params)

  // Asteroid enters atmosphere at ~100 km altitude
  const startAltitude = 100
  const impactVelocity = params.velocity

  for (let i = 0; i <= totalFrames; i++) {
    const progress = i / totalFrames
    const time = progress * 10 // 10 seconds total simulation

    // Altitude decreases as asteroid approaches
    const altitude = Math.max(0, startAltitude * (1 - progress))

    // Velocity increases due to gravity and decreases due to drag
    const gravityAccel = 9.81 / 1000 // km/s²
    const dragFactor = progress * 0.3 // drag increases with time
    const velocity = impactVelocity * (1 + gravityAccel * time - dragFactor)

    // Temperature increases dramatically as asteroid enters atmosphere
    const temperature = 300 + Math.pow(progress, 2) * 5000

    // Pressure increases as altitude decreases
    const pressure = Math.pow(1 - progress, 2) * 1 + progress * 100

    // Energy release accelerates near impact
    const energyReleased = Math.pow(progress, 1.5) * 100

    frames.push({
      time,
      asteroidAltitude: altitude,
      asteroidVelocity: velocity,
      temperature,
      pressure,
      energyReleased,
    })
  }

  return frames
}
