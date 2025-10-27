// Advanced orbital mechanics engine for accurate asteroid trajectory simulation
import { Vector3 } from "three"

export interface OrbitalElements {
  semiMajorAxis: number // in AU
  eccentricity: number
  inclination: number // in degrees
  longitudeOfAscendingNode: number // in degrees
  argumentOfPeriapsis: number // in degrees
  meanAnomaly: number // in degrees
}

export interface TrajectoryPoint {
  position: Vector3
  velocity: Vector3
  time: number
  distance: number // distance from Earth center in km
}

const AU_TO_KM = 149597870.7
const EARTH_RADIUS = 6371
const G = 6.6743e-11 // Gravitational constant
const SUN_MASS = 1.989e30 // kg
const EARTH_MASS = 5.972e24 // kg

// Convert orbital elements to Cartesian coordinates
export function orbitalElementsToCartesian(elements: OrbitalElements, timeFromPeriapsis: number): Vector3 {
  const a = elements.semiMajorAxis * AU_TO_KM
  const e = elements.eccentricity
  const i = (elements.inclination * Math.PI) / 180
  const Omega = (elements.longitudeOfAscendingNode * Math.PI) / 180
  const omega = (elements.argumentOfPeriapsis * Math.PI) / 180
  const M = ((elements.meanAnomaly + (360 * timeFromPeriapsis) / (365.25 * 24 * 3600)) * Math.PI) / 180

  // Solve Kepler's equation for eccentric anomaly
  let E = M
  for (let i = 0; i < 10; i++) {
    E = M + e * Math.sin(E)
  }

  // Calculate true anomaly
  const nu = 2 * Math.atan2(Math.sqrt(1 + e) * Math.sin(E / 2), Math.sqrt(1 - e) * Math.cos(E / 2))

  // Calculate distance from focus
  const r = (a * (1 - e * e)) / (1 + e * Math.cos(nu))

  // Position in orbital plane
  const x = r * Math.cos(nu)
  const y = r * Math.sin(nu)
  const z = 0

  // Rotate to ecliptic coordinates
  const cosOmega = Math.cos(Omega)
  const sinOmega = Math.sin(Omega)
  const cosOmega2 = Math.cos(omega)
  const sinOmega2 = Math.sin(omega)
  const cosI = Math.cos(i)
  const sinI = Math.sin(i)

  const xEcliptic =
    (cosOmega * cosOmega2 - sinOmega * sinOmega2 * cosI) * x - (cosOmega * sinOmega2 + sinOmega * cosOmega2 * cosI) * y

  const yEcliptic =
    (sinOmega * cosOmega2 + cosOmega * sinOmega2 * cosI) * x - (sinOmega * sinOmega2 - cosOmega * cosOmega2 * cosI) * y

  const zEcliptic = sinOmega2 * sinI * x + cosOmega2 * sinI * y

  return new Vector3(xEcliptic, yEcliptic, zEcliptic)
}

// Calculate impact trajectory with atmospheric drag
export function calculateImpactTrajectory(
  asteroidDiameter: number,
  velocity: number,
  impactAngle: number,
  impactLatitude: number,
  impactLongitude: number,
  steps = 100,
): TrajectoryPoint[] {
  const trajectory: TrajectoryPoint[] = []
  const maxAltitude = 100 // km
  const dragCoefficient = 0.47
  const asteroidDensity = 2700 // kg/m^3
  const airDensity = 1.225 // kg/m^3 at sea level

  const asteroidRadius = (asteroidDiameter * 1000) / 2 // convert to meters
  const asteroidMass = (4 / 3) * Math.PI * Math.pow(asteroidRadius, 3) * asteroidDensity
  const crossSectionalArea = Math.PI * Math.pow(asteroidRadius, 2)

  for (let i = 0; i <= steps; i++) {
    const progress = i / steps
    const altitude = maxAltitude * (1 - progress * progress)
    const currentAirDensity = airDensity * Math.exp(-altitude / 8.5) // exponential atmosphere model

    // Calculate drag force
    const dragForce = 0.5 * currentAirDensity * Math.pow(velocity, 2) * dragCoefficient * crossSectionalArea
    const deceleration = dragForce / asteroidMass

    // Update velocity due to drag
    const currentVelocity = velocity * Math.exp(-deceleration * (progress * 100))

    // Calculate position along trajectory
    const horizontalDistance = (velocity * Math.cos((impactAngle * Math.PI) / 180) * progress * 1000) / AU_TO_KM
    const verticalDistance = altitude

    const position = new Vector3(horizontalDistance, verticalDistance, 0)
    const velocityVector = new Vector3(currentVelocity * Math.cos((impactAngle * Math.PI) / 180), -currentVelocity, 0)

    trajectory.push({
      position,
      velocity: velocityVector,
      time: progress * 100, // seconds
      distance: Math.sqrt(horizontalDistance * horizontalDistance + verticalDistance * verticalDistance),
    })
  }

  return trajectory
}

// Calculate impact energy and crater formation
export function calculateImpactEnergy(
  asteroidDiameter: number,
  velocity: number,
  density = 2700,
): {
  energyMegatons: number
  craterDiameter: number
  seismicMagnitude: number
} {
  const asteroidRadius = asteroidDiameter / 2
  const asteroidVolume = (4 / 3) * Math.PI * Math.pow(asteroidRadius, 3)
  const asteroidMass = asteroidVolume * density

  // Kinetic energy in joules
  const velocityMs = velocity * 1000 // convert km/s to m/s
  const energyJoules = 0.5 * asteroidMass * Math.pow(velocityMs, 2)

  // Convert to megatons of TNT (1 megaton = 4.184e15 joules)
  const energyMegatons = energyJoules / 4.184e15

  // Crater diameter using scaling law (Holsapple & Ohno, 2007)
  const targetDensity = 2500 // crustal rock
  const impactorDensity = density
  const gravityAcceleration = 9.81
  const scalingFactor = 0.3 // empirical constant

  const craterDiameter =
    2 *
    scalingFactor *
    Math.pow(asteroidRadius, 1 / 3) *
    Math.pow(velocityMs / Math.sqrt(gravityAcceleration * asteroidRadius), 2 / 3) *
    Math.pow(targetDensity / impactorDensity, 1 / 3)

  // Seismic magnitude using energy-magnitude relationship
  // log10(E) = 1.5 * M + 4.8 (where E is in joules)
  const seismicMagnitude = (Math.log10(energyJoules) - 4.8) / 1.5

  return {
    energyMegatons,
    craterDiameter: craterDiameter / 1000, // convert to km
    seismicMagnitude,
  }
}

// Calculate blast radius zones
export function calculateBlastZones(impactEnergy: number): {
  blastRadius: number
  thermalRadius: number
  seismicRadius: number
  tsunamiRadius: number
} {
  // Blast radius (pressure wave) - scales with cube root of energy
  const blastRadius = 10 * Math.pow(impactEnergy, 1 / 3)

  // Thermal radiation radius - scales with square root of energy
  const thermalRadius = 15 * Math.pow(impactEnergy, 0.5)

  // Seismic wave radius - scales with energy
  const seismicRadius = 20 * Math.pow(impactEnergy, 0.4)

  // Tsunami radius (if ocean impact) - scales with energy
  const tsunamiRadius = 25 * Math.pow(impactEnergy, 0.35)

  return {
    blastRadius,
    thermalRadius,
    seismicRadius,
    tsunamiRadius,
  }
}

// Calculate atmospheric effects
export function calculateAtmosphericEffects(
  impactEnergy: number,
  asteroidDiameter: number,
): {
  dustColumn: number
  opaquenessDuration: number
  temperatureChange: number
} {
  // Dust column height
  const dustColumn = 10 + 5 * Math.log10(impactEnergy)

  // Duration of atmospheric opacity (years)
  const opaquenessDuration = 0.1 + 0.05 * Math.log10(impactEnergy)

  // Temperature change (Celsius) - simplified model
  const temperatureChange = -5 * Math.log10(impactEnergy)

  return {
    dustColumn,
    opaquenessDuration,
    temperatureChange,
  }
}
