/**
 * Population Impact Calculator
 * Calculates the percentage of population affected by asteroid impact
 */

// World population density by region (people per km²)
const POPULATION_DENSITY_MAP: Record<string, number> = {
  // High density regions
  "asia-east": 150, // East Asia (China, Japan, Korea)
  "asia-south": 400, // South Asia (India, Bangladesh)
  europe: 100, // Europe
  africa: 40, // Africa
  "americas-north": 25, // North America
  "americas-south": 30, // South America
  oceania: 5, // Oceania
  default: 50, // Default global average
}

/**
 * Get population density for a given latitude/longitude
 */
function getPopulationDensity(latitude: number, longitude: number): number {
  // Determine region based on coordinates
  if (latitude > 15 && latitude < 55 && longitude > 60 && longitude < 150) {
    if (longitude > 100) return POPULATION_DENSITY_MAP["asia-east"]
    return POPULATION_DENSITY_MAP["asia-south"]
  }

  if (latitude > 35 && latitude < 70 && longitude > -10 && longitude < 40) {
    return POPULATION_DENSITY_MAP["europe"]
  }

  if (latitude > -35 && latitude < 35 && longitude > -20 && longitude < 55) {
    return POPULATION_DENSITY_MAP["africa"]
  }

  if (latitude > 15 && latitude < 70 && longitude > -170 && longitude < -50) {
    return POPULATION_DENSITY_MAP["americas-north"]
  }

  if (latitude > -55 && latitude < 15 && longitude > -85 && longitude < -30) {
    return POPULATION_DENSITY_MAP["americas-south"]
  }

  if (latitude > -50 && latitude < 0 && longitude > 110 && longitude < 180) {
    return POPULATION_DENSITY_MAP["oceania"]
  }

  return POPULATION_DENSITY_MAP["default"]
}

/**
 * Calculate population affected by impact
 */
export function calculatePopulationAffected(
  blastRadiusKm: number,
  thermalRadiusKm: number,
  latitude: number,
  longitude: number,
): {
  blastAffected: number
  thermalAffected: number
  totalAffected: number
  percentageAffected: number
} {
  const populationDensity = getPopulationDensity(latitude, longitude)

  // Calculate areas affected
  const blastArea = Math.PI * Math.pow(blastRadiusKm, 2) // km²
  const thermalArea = Math.PI * Math.pow(thermalRadiusKm, 2) // km²

  // Calculate population affected
  const blastPopulation = blastArea * populationDensity
  const thermalPopulation = thermalArea * populationDensity

  // Total affected (blast + thermal, accounting for overlap)
  const totalAffected = blastPopulation + thermalPopulation * 0.5 // thermal is less lethal

  // World population is approximately 8 billion
  const worldPopulation = 8e9
  const percentageAffected = (totalAffected / worldPopulation) * 100

  return {
    blastAffected: Math.round(blastPopulation),
    thermalAffected: Math.round(thermalPopulation),
    totalAffected: Math.round(totalAffected),
    percentageAffected: Math.min(100, percentageAffected),
  }
}

/**
 * Get population density category for display
 */
export function getPopulationDensityCategory(latitude: number, longitude: number): string {
  const density = getPopulationDensity(latitude, longitude)

  if (density > 200) return "Very High"
  if (density > 100) return "High"
  if (density > 50) return "Moderate"
  if (density > 20) return "Low"
  return "Very Low"
}
