import type { DeviceInfo, CODMSensitivitySettings } from "../types"

// CODM-specific interfaces
interface CODMSensitivitySettings {
  // MP (Multiplayer) - FPP Mode sensitivities
  mp: {
    // Camera sensitivity
    cameraFpp: number
    steeringSensitivity: number
    redDot: number
    adsSensitivity: number
    tacticalScope: number
    sniperScope: number
    scope3x: number
    scope4x: number
    scope6x: number
    scope8x: number
    verticalTurningSensitivity: number
    
    // Firing sensitivity
    firingCameraFpp: number
    firingSteeringSensitivity: number
    firingRedDot: number
    firingAdsSensitivity: number
    firingTacticalScope: number
    firingSniperScope: number
    firingScope3x: number
    firingScope4x: number
    firingScope6x: number
    firingScope8x: number
    firingVerticalTurningSensitivity: number
  }
  
  // BR (Battle Royale) - TPP Mode sensitivities
  br: {
    // Camera sensitivity
    cameraFpp: number
    steeringSensitivity: number
    redDot: number
    adsSensitivity: number
    tacticalScope: number
    sniperScope: number
    thirdPersonSensitivity: number  // Only exists in BR
    scope3x: number
    scope4x: number
    scope6x: number
    scope8x: number
    verticalTurningSensitivity: number
    
    // Firing sensitivity
    firingCameraFpp: number
    firingSteeringSensitivity: number
    firingRedDot: number
    firingAdsSensitivity: number
    firingTacticalScope: number
    firingSniperScope: number
    firingThirdPersonSensitivity: number  // Only exists in BR
    firingScope3x: number
    firingScope4x: number
    firingScope6x: number
    firingScope8x: number
    firingVerticalTurningSensitivity: number
  }
}

interface DeviceInfo {
  name: string
  brand?: string
  screenSize: number
  refreshRate: number
  touchSamplingRate: number
  processorScore: number
  gpuScore: number
  releaseYear: number
  ram?: number
}

// Cache for optimization calculations
let codmOptimizationCache: { timestamp: number; factor: number; lastCalculated: number } | null = null

const getCODMOptimizationTimestamp = (): number => {
  try {
    const stored = localStorage.getItem("codmSensitivityOptimizationTimestamp")
    if (!stored) {
      const timestamp = Date.now()
      localStorage.setItem("codmSensitivityOptimizationTimestamp", timestamp.toString())
      return timestamp
    }
    return Number.parseInt(stored, 10)
  } catch (error) {
    return Date.now()
  }
}

const getDaysElapsed = (timestamp: number): number => {
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.floor((Date.now() - timestamp) / msPerDay)
}

const getCODMOptimizationFactor = (): number => {
  const now = Date.now()

  // Use cache if it's less than 1 hour old
  if (codmOptimizationCache && now - codmOptimizationCache.lastCalculated < 3600000) {
    return codmOptimizationCache.factor
  }

  const timestamp = getCODMOptimizationTimestamp()
  const daysElapsed = getDaysElapsed(timestamp)
  const optimizationDays = Math.min(daysElapsed, 14) // CODM has longer optimization period
  const factor = 1 + optimizationDays * 0.01 // Slower progression for CODM

  codmOptimizationCache = {
    timestamp,
    factor,
    lastCalculated: now,
  }

  return factor
}

// Hardware-based sensitivity calculation factors
const getTouchSamplingFactor = (touchSamplingRate: number): number => {
  if (touchSamplingRate >= 240) return 0.88      // Ultra responsive - lower sensitivity needed
  if (touchSamplingRate >= 180) return 0.93      // Very responsive - slightly lower
  if (touchSamplingRate >= 120) return 1.0       // Standard baseline
  if (touchSamplingRate >= 90) return 1.12       // Need higher sensitivity
  return 1.25                                     // Poor touch response - much higher needed
}

const getRefreshRateFactor = (refreshRate: number): number => {
  if (refreshRate >= 144) return 0.85            // Ultra smooth - can use lower sensitivity
  if (refreshRate >= 120) return 0.90            // Very smooth - lower sensitivity possible
  if (refreshRate >= 90) return 1.0              // Standard baseline
  if (refreshRate >= 75) return 1.08             // Slightly choppy - need higher
  return 1.18                                     // Choppy visuals - need much higher sensitivity
}

const getPerformanceFactor = (processorScore: number, gpuScore: number): number => {
  const avgPerformance = (processorScore + gpuScore) / 2
  
  if (avgPerformance >= 95) return 0.88          // Flagship performance - very low sensitivity
  if (avgPerformance >= 85) return 0.92          // High performance - lower sensitivity
  if (avgPerformance >= 75) return 1.0           // Standard baseline
  if (avgPerformance >= 65) return 1.10          // Need compensation
  if (avgPerformance >= 55) return 1.20          // Significant compensation
  return 1.35                                     // Major compensation needed
}

const getScreenSizeFactor = (screenSize: number): number => {
  if (screenSize < 5.0) return 1.15              // Small screen - higher sensitivity needed
  if (screenSize < 5.5) return 1.08              // Slightly small
  if (screenSize < 6.2) return 1.0               // Standard baseline
  if (screenSize < 6.8) return 0.95              // Large screen - can use lower
  return 0.88                                     // Very large screen - much lower sensitivity
}

const getAgeFactor = (releaseYear: number): number => {
  const currentYear = new Date().getFullYear()
  const deviceAge = currentYear - releaseYear
  
  if (deviceAge <= 1) return 0.95                // Very new - optimized
  if (deviceAge <= 2) return 1.0                 // Baseline
  if (deviceAge <= 3) return 1.05                // Slightly older
  if (deviceAge <= 4) return 1.12                // Getting old
  return 1.20                                     // Old device - needs compensation
}

// Removed play style modifiers - using finger count only

// Finger count modifiers (replaces experience level)
const getFingerCountModifier = (fingerCount: string): number => {
  switch (fingerCount.toLowerCase()) {
    case "2":
    case "2finger":
    case "2fingers":
      return 1.25      // Highest sensitivity - thumbs only, limited range
    case "3":
    case "3finger":
    case "3fingers":
      return 1.10      // Medium-high sensitivity
    case "4":
    case "4finger":
    case "4fingers":
      return 0.95      // Lower sensitivity - better control
    case "4+":
    case "5finger":
    case "5fingers":
    case "6finger":
    case "6fingers":
    case "claw":
      return 0.85      // Lowest sensitivity - maximum precision control
    default:
      return 1.0       // Default to balanced
  }
}

// Calculate base sensitivity using hardware factors
const calculateCODMBaseSensitivity = (deviceInfo: DeviceInfo, gameMode: "mp" | "br"): number => {
  const touchFactor = getTouchSamplingFactor(deviceInfo.touchSamplingRate)
  const refreshFactor = getRefreshRateFactor(deviceInfo.refreshRate)
  const performanceFactor = getPerformanceFactor(deviceInfo.processorScore, deviceInfo.gpuScore)
  const screenFactor = getScreenSizeFactor(deviceInfo.screenSize)
  const ageFactor = getAgeFactor(deviceInfo.releaseYear)
  const optimizationFactor = getCODMOptimizationFactor()

  // Different base values for MP vs BR
  const baseValue = gameMode === "mp" ? 65 : 80  // MP needs lower base (FPP), BR needs higher (TPP)

  const calculatedSensitivity = baseValue * touchFactor * refreshFactor * 
                               performanceFactor * screenFactor * ageFactor * optimizationFactor

  // Ensure reasonable bounds
  return Math.min(120, Math.max(45, Math.round(calculatedSensitivity)))
}

// Calculate sensitivities for a specific game mode
const calculateModeSpecificSensitivity = (
  deviceInfo: DeviceInfo,
  gameMode: "mp" | "br",
  fingerCount: string,
) => {
  const baseSensitivity = calculateCODMBaseSensitivity(deviceInfo, gameMode)
  const fingerCountModifier = getFingerCountModifier(fingerCount)

  const finalBase = baseSensitivity * fingerCountModifier

  // Calculate camera sensitivity
  const cameraFpp = Math.min(200, Math.max(40, Math.round(finalBase)))

  // Calculate steering sensitivity (typically 20-30% higher than camera)
  const steeringSensitivity = Math.min(200, Math.max(50, Math.round(finalBase * 1.25)))

  // Calculate ADS sensitivities with scope-specific multipliers
  const redDot = Math.min(200, Math.max(35, Math.round(finalBase * 0.78)))
  const adsSensitivity = Math.min(200, Math.max(30, Math.round(finalBase * 0.72)))
  const tacticalScope = Math.min(200, Math.max(25, Math.round(finalBase * 0.65)))
  const scope3x = Math.min(200, Math.max(22, Math.round(finalBase * 0.58)))
  const scope4x = Math.min(200, Math.max(20, Math.round(finalBase * 0.52)))
  const scope6x = Math.min(200, Math.max(18, Math.round(finalBase * 0.42)))
  const scope8x = Math.min(200, Math.max(15, Math.round(finalBase * 0.35)))
  const sniperScope = Math.min(200, Math.max(12, Math.round(finalBase * 0.28)))

  // Third person sensitivity (only for BR mode)
  const thirdPersonSensitivity = gameMode === "br" 
    ? Math.min(200, Math.max(35, Math.round(finalBase * 0.92)))
    : undefined

  // Vertical turning sensitivity (typically 80-90% of horizontal)
  const verticalTurningSensitivity = Math.min(200, Math.max(30, Math.round(finalBase * 0.85)))

  // Firing sensitivities (same calculations but with slight adjustments based on finger count)
  const firingModifier = fingerCount === "2" || fingerCount === "2fingers" ? 1.05 : 
                        fingerCount === "4+" || fingerCount.includes("claw") ? 0.96 : 0.98

  const firingCameraFpp = Math.min(200, Math.max(40, Math.round(cameraFpp * firingModifier)))
  const firingSteeringSensitivity = Math.min(200, Math.max(50, Math.round(steeringSensitivity * firingModifier)))
  const firingRedDot = Math.min(200, Math.max(35, Math.round(redDot * firingModifier)))
  const firingAdsSensitivity = Math.min(200, Math.max(30, Math.round(adsSensitivity * firingModifier)))
  const firingTacticalScope = Math.min(200, Math.max(25, Math.round(tacticalScope * firingModifier)))
  const firingScope3x = Math.min(200, Math.max(22, Math.round(scope3x * firingModifier)))
  const firingScope4x = Math.min(200, Math.max(20, Math.round(scope4x * firingModifier)))
  const firingScope6x = Math.min(200, Math.max(18, Math.round(scope6x * firingModifier)))
  const firingScope8x = Math.min(200, Math.max(15, Math.round(scope8x * firingModifier)))
  const firingSniperScope = Math.min(200, Math.max(12, Math.round(sniperScope * firingModifier)))
  const firingThirdPersonSensitivity = gameMode === "br" && thirdPersonSensitivity
    ? Math.min(200, Math.max(35, Math.round(thirdPersonSensitivity * firingModifier)))
    : undefined
  const firingVerticalTurningSensitivity = Math.min(200, Math.max(30, Math.round(verticalTurningSensitivity * firingModifier)))

  const result: any = {
    cameraFpp,
    steeringSensitivity,
    redDot,
    adsSensitivity,
    tacticalScope,
    sniperScope,
    scope3x,
    scope4x,
    scope6x,
    scope8x,
    verticalTurningSensitivity,
    firingCameraFpp,
    firingSteeringSensitivity,
    firingRedDot,
    firingAdsSensitivity,
    firingTacticalScope,
    firingSniperScope,
    firingScope3x,
    firingScope4x,
    firingScope6x,
    firingScope8x,
    firingVerticalTurningSensitivity,
  }

  // Add third person sensitivities only for BR mode
  if (gameMode === "br") {
    result.thirdPersonSensitivity = thirdPersonSensitivity
    result.firingThirdPersonSensitivity = firingThirdPersonSensitivity
  }

  return result
}

// Main calculation function
export const calculateCODMSensitivity = (
  deviceInfo: DeviceInfo,
  fingerCount: string,
): CODMSensitivitySettings => {
  // Calculate MP (FPP) sensitivities
  const mpSensitivities = calculateModeSpecificSensitivity(deviceInfo, "mp", fingerCount)
  
  // Calculate BR (TPP) sensitivities  
  const brSensitivities = calculateModeSpecificSensitivity(deviceInfo, "br", fingerCount)

  return {
    mp: mpSensitivities,
    br: brSensitivities,
  }
}

// Utility functions
export const getCODMDevicePerformanceTier = (deviceInfo: DeviceInfo): "budget" | "mid-range" | "high-end" | "flagship" => {
  const avgPerformance = (deviceInfo.processorScore + deviceInfo.gpuScore) / 2

  if (avgPerformance < 60) return "budget"
  if (avgPerformance < 75) return "mid-range"
  if (avgPerformance < 90) return "high-end"
  return "flagship"
}

export const getCODMSensitivityAnalysis = (deviceInfo: DeviceInfo) => {
  const touchFactor = getTouchSamplingFactor(deviceInfo.touchSamplingRate)
  const refreshFactor = getRefreshRateFactor(deviceInfo.refreshRate)
  const performanceFactor = getPerformanceFactor(deviceInfo.processorScore, deviceInfo.gpuScore)
  const screenFactor = getScreenSizeFactor(deviceInfo.screenSize)
  const tier = getCODMDevicePerformanceTier(deviceInfo)

  return {
    tier,
    touchResponsiveness: touchFactor < 1 ? "Excellent" : touchFactor > 1.1 ? "Poor" : "Good",
    displaySmoothing: refreshFactor < 1 ? "Excellent" : refreshFactor > 1.1 ? "Poor" : "Good",
    performanceLevel: performanceFactor < 1 ? "High" : performanceFactor > 1.1 ? "Low" : "Standard",
    screenOptimization: screenFactor < 1 ? "Large Screen Advantage" : screenFactor > 1.1 ? "Small Screen Challenge" : "Standard",
    mpVsBrDifference: "MP uses lower base sensitivity (FPP mode), BR uses higher base sensitivity (TPP mode)",
    recommendedFingerCount: tier === "flagship" ? "4+ fingers for maximum precision" : 
                           tier === "high-end" ? "3-4 fingers recommended" :
                           tier === "mid-range" ? "2-3 fingers suitable" : "2 fingers acceptable",
  }
}

// Reset optimization cache
export const resetCODMOptimizationCache = (): void => {
  codmOptimizationCache = null
  try {
    localStorage.removeItem("codmSensitivityOptimizationTimestamp")
  } catch (error) {
    // Silently handle localStorage errors
  }
}
