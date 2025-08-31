export interface Device {
  id: string
  name: string
  type: "phone" | "tablet"
  brand: string
  model: string
  screen_size_inches: number
  resolution_width_px: number
  resolution_height_px: number
  aspect_ratio: string
  dpi: number
  refresh_rate_hz: number
  processor: string
  ram_gb: number
  storage_gb: number
  battery_mah: number
  os_version: string
  release_date: string
  price_usd: number
  image_url: string
}

export interface SensitivityResult {
  general: number
  redDot: number
  _2xScope: number
  _4xScope: number
  _awmScope: number
  _freeLook: number
}

export interface DeviceInfo {
  id: string
  name: string
  type: "phone" | "tablet"
  brand?: string
  screenSize: number
  refreshRate: number
  touchSamplingRate: number
  processorScore: number
  gpuScore: number
  releaseYear: number
  ram?: number
}

export interface User {
  id: string
  username: string
  role: "user" | "vip" | "admin"
  generationsToday: number
  lastGenerationDate: string
  createdAt: string
}

export interface UserProfile {
  id: string
  username: string
  email: string
  role: "user" | "vip" | "admin"
  weeklyGenerations: number
  vipExpiresAt?: string // ISO string date
}

export interface Changelog {
  id: string
  version: string
  title: string
  description: string
  changes: string[] // Array of individual changes
  is_published: boolean
  created_at: string
}

// Free Fire sensitivity settings
export interface SensitivitySettings {
  general: number
  redDot: number
  scope2x: number
  scope4x: number
  sniperScope: number
  freeLook: number
}

// Call of Duty Mobile sensitivity settings
export interface CODMSensitivitySettings {
  // Camera sensitivity
  cameraFpp: number // First Person Camera

  // Steering sensitivity
  steeringSensitivity: number // Vehicle steering

  // ADS (Aim Down Sight) sensitivity for different scopes
  redDot: number // Red Dot sight
  adsSensitivity: number // General ADS
  tacticalScope: number // Basic tactical scope
  sniperScope: number // Sniper scope
  scope3x: number // 3x Tactical scope
  scope4x: number // 4x Tactical scope
  scope6x: number // 6x Tactical scope
  scope8x: number // 8x Tactical scope

  // Third person sensitivity
  thirdPersonSensitivity: number

  // Vertical turning sensitivity
  verticalTurningSensitivity: number

  // Firing sensitivity (same categories as camera)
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
  firingThirdPersonSensitivity: number
  firingVerticalTurningSensitivity: number
}
