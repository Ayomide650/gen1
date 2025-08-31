"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { Search, Smartphone, Tablet, ChevronDown, Play, Target, Zap, Hand } from "lucide-react"
import { deviceDatabase } from "../data/deviceDatabase"
import type { DeviceInfo } from "../types"

interface DeviceSelectionFormProps {
  onGenerate: (device: DeviceInfo, fingerCount: string) => void
  canGenerate: boolean
  userRole: "user" | "vip" | "admin"
  selectedGame: "freefire" | "codm"
}

const DeviceSelectionForm: React.FC<DeviceSelectionFormProps> = ({
  onGenerate,
  canGenerate,
  userRole,
  selectedGame,
}) => {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDevice, setSelectedDevice] = useState<DeviceInfo | null>(null)
  const [fingerCount, setFingerCount] = useState("")
  const [showDropdown, setShowDropdown] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  const gameDisplayName = selectedGame === "codm" ? "Call of Duty Mobile" : "Free Fire"
  const GameIcon = selectedGame === "codm" ? Zap : Target

  // Convert deviceDatabase object to array and filter based on search term
  const filteredDevices = useMemo(() => {
    if (!searchTerm.trim() || !deviceDatabase) return []

    const deviceEntries = Object.entries(deviceDatabase)
    return deviceEntries
      .filter(([deviceName, deviceData]) => {
        if (!deviceName || !deviceData) return false
        const name = deviceName.toLowerCase()
        const search = searchTerm.toLowerCase()
        return name.includes(search)
      })
      .slice(0, 10) // Limit to 10 results
      .map(([deviceName, deviceData]) => ({
        name: deviceName,
        data: deviceData,
      }))
  }, [searchTerm])

  // Finger count options based on game and user role
  const getFingerCountOptions = () => {
    if (selectedGame === "codm") {
      // CODM has same calculator for all users - all options available
      return [
        { 
          value: "2fingers", 
          label: "2 Fingers (Thumbs)", 
          description: "Basic thumb controls",
          icon: "👍",
          locked: false 
        },
        { 
          value: "3fingers", 
          label: "3 Fingers", 
          description: "Thumbs + 1 index finger",
          icon: "🤟",
          locked: false 
        },
        { 
          value: "4fingers", 
          label: "4 Fingers", 
          description: "Better control",
          icon: "🖐️",
          locked: false 
        },
        { 
          value: "4+", 
          label: "4+ Fingers (Boss level)", 
          description: "Maximum precision control",
          icon: "🦅",
          locked: false 
        },
      ]
    } else {
      // Free Fire with VIP restrictions (keeping the old play style system for Free Fire)
      const isVipOrAdmin = userRole === "vip" || userRole === "admin"
      
      return [
        { 
          value: "balanced", 
          label: "Balanced", 
          description: "Well-rounded gameplay", 
          icon: "⚖️",
          locked: false 
        },
        { 
          value: "aggressive", 
          label: "Aggressive", 
          description: "Fast-paced rushing", 
          icon: "⚡",
          locked: !isVipOrAdmin,
          vipFeature: true
        },
        { 
          value: "precise", 
          label: "Precise", 
          description: "Accuracy-focused gameplay", 
          icon: "🎯",
          locked: !isVipOrAdmin,
          vipFeature: true
        },
        { 
          value: "defensive", 
          label: "Defensive", 
          description: "Cautious positioning", 
          icon: "🛡️",
          locked: !isVipOrAdmin,
          vipFeature: true
        },
      ]
    }
  }

  const handleDeviceSelect = (deviceName: string, deviceData: any) => {
    const device: DeviceInfo = {
      id: deviceName.toLowerCase().replace(/\s+/g, "-"),
      name: deviceName,
      screen_size_inches: deviceData.screenSize || 6.1,
      refresh_rate_hz: deviceData.refreshRate || 60,
      touch_sampling_rate_hz: deviceData.touchSamplingRate || 120,
      processor_score: deviceData.processorScore || 500000,
      gpu_score: deviceData.gpuScore || 50000,
      release_year: deviceData.releaseYear || 2023,
      type: (deviceData.screenSize || 6.1) >= 7 ? "tablet" : "phone",
      detectionMethod: "manual",
    }

    setSelectedDevice(device)
    setShowDropdown(false)
    setSearchTerm(deviceName)
  }

  const handleFingerCountClick = (value: string, isLocked: boolean) => {
    if (isLocked) return // Don't allow selection of locked options
    setFingerCount(value)
  }

  const handleGenerate = async () => {
    if (!selectedDevice || !fingerCount || !canGenerate) return

    setIsGenerating(true)
    try {
      await onGenerate(selectedDevice, fingerCount)
    } finally {
      setIsGenerating(false)
    }
  }

  const isFormValid = selectedDevice && fingerCount && canGenerate

  return (
    <div className="space-y-6">
      {/* Game Display */}
      <div className="flex items-center space-x-3 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <GameIcon className="w-6 h-6 text-blue-600 dark:text-blue-400" />
        <div>
          <h3 className="font-semibold text-blue-800 dark:text-blue-200">{gameDisplayName} Calculator</h3>
          <p className="text-sm text-blue-600 dark:text-blue-400">
            {selectedGame === "codm"
              ? "24 sensitivity categories - Finger-count based optimization"
              : "6 sensitivity categories - Play style based optimization"}
          </p>
        </div>
      </div>

      {/* Device Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Select Your Device</label>
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setShowDropdown(true)
                if (!e.target.value) {
                  setSelectedDevice(null)
                }
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search for your device..."
              className="w-full pl-10 pr-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          </div>

          {/* Dropdown */}
          {showDropdown && searchTerm && (
            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
              {filteredDevices.length > 0 ? (
                filteredDevices.map(({ name, data }) => (
                  <button
                    key={name}
                    onClick={() => handleDeviceSelect(name, data)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-600 flex items-center space-x-3 border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                  >
                    {(data.screenSize || 6.1) >= 7 ? (
                      <Tablet className="w-5 h-5 text-gray-400" />
                    ) : (
                      <Smartphone className="w-5 h-5 text-gray-400" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {data.screenSize || 6.1}" • {data.refreshRate || 60}Hz
                      </p>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-gray-500 dark:text-gray-400 text-center">No devices found</div>
              )}
            </div>
          )}
        </div>

        {selectedDevice && (
          <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center space-x-2">
              {selectedDevice.type === "tablet" ? (
                <Tablet className="w-5 h-5 text-green-600 dark:text-green-400" />
              ) : (
                <Smartphone className="w-5 h-5 text-green-600 dark:text-green-400" />
              )}
              <div>
                <p className="font-medium text-green-800 dark:text-green-200">{selectedDevice.name}</p>
                <p className="text-sm text-green-600 dark:text-green-400">
                  {selectedDevice.screen_size_inches}" display • {selectedDevice.refresh_rate_hz}Hz refresh rate
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Finger Count / Play Style Selection */}
      <div className="space-y-2">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
          {selectedGame === "codm" ? "Finger Count" : "Play Style"}
        </label>
        <div className="grid grid-cols-1 gap-3">
          {getFingerCountOptions().map((option) => (
            <div
              key={option.value}
              className={`relative flex items-center p-4 border rounded-lg transition-colors ${
                option.locked
                  ? "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 opacity-60"
                  : fingerCount === option.value
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20 cursor-pointer"
                  : "border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
              }`}
              onClick={() => handleFingerCountClick(option.value, option.locked)}
            >
              <input
                type="radio"
                name="fingerCount"
                value={option.value}
                checked={fingerCount === option.value}
                onChange={(e) => !option.locked && setFingerCount(e.target.value)}
                disabled={option.locked}
                className="sr-only"
              />
              <div className="flex items-center space-x-3 flex-1">
                <span className="text-2xl">{option.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span 
                      className={`font-medium ${
                        option.locked 
                          ? "text-gray-400 dark:text-gray-500" 
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {option.label}
                    </span>
                    {selectedGame === "freefire" && option.vipFeature && (
                      <span className="px-2 py-1 text-xs bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 rounded-full">
                        VIP+
                      </span>
                    )}
                  </div>
                  <p className={`text-sm mt-1 ${
                    option.locked 
                      ? "text-gray-400 dark:text-gray-500" 
                      : "text-gray-600 dark:text-gray-400"
                  }`}>
                    {option.description}
                    {option.locked && " (Upgrade to VIP to unlock)"}
                  </p>
                </div>
              </div>
              {fingerCount === option.value && !option.locked && (
                <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                  <div className="w-2 h-2 bg-white rounded-full"></div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Generate Button */}
      <button
        onClick={handleGenerate}
        disabled={!isFormValid || isGenerating}
        className={`w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-lg font-medium transition-colors ${
          isFormValid && !isGenerating
            ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white"
            : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
        }`}
      >
        {isGenerating ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            <span>Generating...</span>
          </>
        ) : (
          <>
            <Play className="w-5 h-5" />
            <span>Generate {gameDisplayName} Settings</span>
          </>
        )}
      </button>

      {!canGenerate && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400">
            You need an internet connection to generate sensitivity settings.
          </p>
        </div>
      )}

      {/* Calculator Info */}
      <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <h4 className="font-medium text-gray-900 dark:text-white mb-2">Calculator Information</h4>
        <div className="space-y-2 text-sm">
          {selectedGame === "codm" ? (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Game:</span>
                <span className="font-medium text-gray-900 dark:text-white">Call of Duty Mobile</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Categories:</span>
                <span className="font-medium text-gray-900 dark:text-white">24 sensitivity settings</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Optimization:</span>
                <span className="font-medium text-gray-900 dark:text-white">Finger-count based</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Options:</span>
                <span className="font-medium text-gray-900 dark:text-white">4 finger configurations</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Game:</span>
                <span className="font-medium text-gray-900 dark:text-white">Free Fire</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Categories:</span>
                <span className="font-medium text-gray-900 dark:text-white">6 sensitivity settings</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Calculator:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {userRole === "user" ? "Basic" : "Advanced"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Play Styles:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {userRole === "user" ? "1 available" : "4 available"}
                </span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default DeviceSelectionForm
