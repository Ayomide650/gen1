"use client"

import type React from "react"
import { useState } from "react"
import { Copy, Download, Share2, Check } from "lucide-react"
import type { DeviceInfo, CODMSensitivitySettings } from "../types"

interface CODMResultsPanelProps {
  result?: CODMSensitivitySettings | null
  device?: DeviceInfo | null
  settings?: CODMSensitivitySettings | null
  fingerCount?: string
}

const CODMResultsPanel: React.FC<CODMResultsPanelProps> = ({
  result,
  device,
  settings,
  fingerCount = "",
}) => {
  const [copied, setCopied] = useState(false)
  const [activeMode, setActiveMode] = useState<"mp" | "br">("mp")

  // Use either result or settings prop
  const sensitivityData = result || settings

  if (!sensitivityData) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🎯</span>
          </div>
          <h3 className="text-lg font-medium text-gray-500 dark:text-gray-400 mb-2">No Settings Generated</h3>
          <p className="text-gray-400 dark:text-gray-500 text-sm">
            Select your device and preferences to generate optimized CODM sensitivity settings.
          </p>
        </div>
      </div>
    )
  }

  const deviceName = device?.name || "Unknown Device"
  const currentData = sensitivityData[activeMode]

  // Camera & Movement Settings
  const cameraSettings = [
    { label: "Camera FPP", value: currentData?.cameraFpp ?? 0 },
    { label: "Steering", value: currentData?.steeringSensitivity ?? 0 },
    { label: "Vertical Turning", value: currentData?.verticalTurningSensitivity ?? 0 },
    ...(activeMode === "br" ? [{ label: "Third Person", value: currentData?.thirdPersonSensitivity ?? 0 }] : []),
  ]

  // ADS Settings
  const adsSettings = [
    { label: "Red Dot", value: currentData?.redDot ?? 0 },
    { label: "ADS General", value: currentData?.adsSensitivity ?? 0 },
    { label: "Tactical Scope", value: currentData?.tacticalScope ?? 0 },
    { label: "3x Scope", value: currentData?.scope3x ?? 0 },
    { label: "4x Scope", value: currentData?.scope4x ?? 0 },
    { label: "6x Scope", value: currentData?.scope6x ?? 0 },
    { label: "8x Scope", value: currentData?.scope8x ?? 0 },
    { label: "Sniper Scope", value: currentData?.sniperScope ?? 0 },
  ]

  // Firing Settings
  const firingSettings = [
    { label: "Firing Camera", value: currentData?.firingCameraFpp ?? 0 },
    { label: "Firing Steering", value: currentData?.firingSteeringSensitivity ?? 0 },
    { label: "Firing Vertical", value: currentData?.firingVerticalTurningSensitivity ?? 0 },
    { label: "Firing Red Dot", value: currentData?.firingRedDot ?? 0 },
    { label: "Firing ADS", value: currentData?.firingAdsSensitivity ?? 0 },
    { label: "Firing Tactical", value: currentData?.firingTacticalScope ?? 0 },
    { label: "Firing 3x", value: currentData?.firingScope3x ?? 0 },
    { label: "Firing 4x", value: currentData?.firingScope4x ?? 0 },
    { label: "Firing 6x", value: currentData?.firingScope6x ?? 0 },
    { label: "Firing 8x", value: currentData?.firingScope8x ?? 0 },
    { label: "Firing Sniper", value: currentData?.firingSniperScope ?? 0 },
    ...(activeMode === "br" ? [{ label: "Firing Third Person", value: currentData?.firingThirdPersonSensitivity ?? 0 }] : []),
  ]

  const handleCopySettings = async () => {
    const settingsText = `
CODM Sensitivity Settings - ${activeMode.toUpperCase()} Mode
Device: ${deviceName}
Finger Count: ${fingerCount || "Not specified"}

Camera & Movement:
${cameraSettings.map((setting) => `- ${setting.label}: ${setting.value}`).join("\n")}

ADS Sensitivity:
${adsSettings.map((setting) => `- ${setting.label}: ${setting.value}`).join("\n")}

Firing Sensitivity:
${firingSettings.map((setting) => `- ${setting.label}: ${setting.value}`).join("\n")}
    `.trim()

    try {
      await navigator.clipboard.writeText(settingsText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error("Failed to copy settings:", err)
    }
  }

  const handleExportSettings = () => {
    if (!device) return

    // Create canvas for image export
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = 1000
    canvas.height = 1400

    // Black background
    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, 1000, 1400)

    // Title
    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 36px Arial"
    ctx.textAlign = "center"
    ctx.fillText(`CODM ${activeMode.toUpperCase()} Sensitivity Settings`, 500, 50)

    // Device name
    ctx.fillStyle = "#9ca3af"
    ctx.font = "20px Arial"
    ctx.fillText(`Device: ${deviceName}`, 500, 90)

    let yPos = 140

    // Camera Settings
    ctx.fillStyle = "#60a5fa"
    ctx.font = "bold 24px Arial"
    ctx.textAlign = "left"
    ctx.fillText("Camera & Movement", 50, yPos)
    yPos += 40

    cameraSettings.forEach((setting) => {
      ctx.fillStyle = "#ffffff"
      ctx.font = "18px Arial"
      ctx.fillText(`${setting.label}: ${setting.value}`, 70, yPos)
      yPos += 30
    })

    yPos += 20

    // ADS Settings
    ctx.fillStyle = "#34d399"
    ctx.font = "bold 24px Arial"
    ctx.fillText("ADS Sensitivity", 50, yPos)
    yPos += 40

    adsSettings.forEach((setting) => {
      ctx.fillStyle = "#ffffff"
      ctx.font = "18px Arial"
      ctx.fillText(`${setting.label}: ${setting.value}`, 70, yPos)
      yPos += 30
    })

    yPos += 20

    // Firing Settings
    ctx.fillStyle = "#f59e0b"
    ctx.font = "bold 24px Arial"
    ctx.fillText("Firing Sensitivity", 50, yPos)
    yPos += 40

    firingSettings.forEach((setting) => {
      ctx.fillStyle = "#ffffff"
      ctx.font = "18px Arial"
      ctx.fillText(`${setting.label}: ${setting.value}`, 70, yPos)
      yPos += 30
    })

    // Footer
    ctx.fillStyle = "#6b7280"
    ctx.font = "16px Arial"
    ctx.textAlign = "center"
    ctx.fillText(`Generated on ${new Date().toLocaleDateString()}`, 500, 1380)

    // Download the image
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `codm-${activeMode}-sensitivity-${deviceName.toLowerCase().replace(/\s+/g, "-")}.png`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
      }
    }, "image/png")
  }

  const handleShareSettings = async () => {
    const settingsText = `Check out my CODM ${activeMode.toUpperCase()} sensitivity settings for ${deviceName}!\n\nCamera: ${currentData?.cameraFpp} | Red Dot: ${currentData?.redDot} | 4x Scope: ${currentData?.scope4x}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: `My CODM ${activeMode.toUpperCase()} Sensitivity Settings`,
          text: settingsText,
        })
      } catch (err) {
        console.error("Error sharing:", err)
        handleCopySettings()
      }
    } else {
      handleCopySettings()
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
      <div className="mb-6">
        <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">CODM Sensitivity Settings</h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Device: <span className="font-medium">{deviceName}</span>
          {fingerCount && (
            <>
              {" • "}
              <span className="font-medium">{fingerCount} Fingers</span>
            </>
          )}
        </p>

        {/* Mode Selector */}
        <div className="flex space-x-2 mt-4">
          <button
            onClick={() => setActiveMode("mp")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeMode === "mp"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            MP (Multiplayer)
          </button>
          <button
            onClick={() => setActiveMode("br")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeMode === "br"
                ? "bg-blue-500 text-white"
                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
            }`}
          >
            BR (Battle Royale)
          </button>
        </div>
      </div>

      <div className="space-y-6 mb-6">
        {/* Camera & Movement Settings */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 dark:text-white mb-3">Camera & Movement</h4>
          <div className="grid grid-cols-2 gap-3">
            {cameraSettings.map((setting, index) => (
              <div
                key={index}
                className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-lg p-3"
              >
                <h5 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-1">{setting.label}</h5>
                <p className="text-xl font-bold text-blue-900 dark:text-blue-100">{setting.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ADS Settings */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 dark:text-white mb-3">ADS Sensitivity</h4>
          <div className="grid grid-cols-2 gap-3">
            {adsSettings.map((setting, index) => (
              <div
                key={index}
                className="bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 rounded-lg p-3"
              >
                <h5 className="text-sm font-medium text-green-800 dark:text-green-200 mb-1">{setting.label}</h5>
                <p className="text-xl font-bold text-green-900 dark:text-green-100">{setting.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Firing Settings */}
        <div>
          <h4 className="text-lg font-medium text-gray-800 dark:text-white mb-3">Firing Sensitivity</h4>
          <div className="grid grid-cols-2 gap-3">
            {firingSettings.map((setting, index) => (
              <div
                key={index}
                className="bg-gradient-to-r from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-lg p-3"
              >
                <h5 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-1">{setting.label}</h5>
                <p className="text-xl font-bold text-orange-900 dark:text-orange-100">{setting.value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={handleCopySettings}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/30 transition-colors"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span className="text-sm font-medium">{copied ? "Copied!" : "Copy"}</span>
        </button>

        {device && (
          <button
            onClick={handleExportSettings}
            className="flex items-center space-x-2 px-4 py-2 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/30 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
        )}

        <button
          onClick={handleShareSettings}
          className="flex items-center space-x-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/30 transition-colors"
        >
          <Share2 className="w-4 h-4" />
          <span className="text-sm font-medium">Share</span>
        </button>
      </div>
    </div>
  )
}

export default CODMResultsPanel
