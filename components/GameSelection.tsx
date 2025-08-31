"use client"

import type React from "react"
import { useState } from "react"
import { Gamepad2, Target, Zap } from "lucide-react"

interface GameSelectionProps {
  onGameSelect: (game: "freefire" | "codm") => void
}

const GameSelection: React.FC<GameSelectionProps> = ({ onGameSelect }) => {
  const [selectedGame, setSelectedGame] = useState<"freefire" | "codm" | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleGameSelect = (game: "freefire" | "codm") => {
    setSelectedGame(game)
    setIsLoading(true)

    // Add a small delay for better UX
    setTimeout(() => {
      onGameSelect(game)
      setIsLoading(false)
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
              <Gamepad2 className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Pick Your Game</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Choose your preferred mobile game to get optimized sensitivity settings
          </p>
        </div>

        {/* Game Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Free Fire */}
          <div
            className={`group relative bg-white/10 backdrop-blur-lg rounded-2xl p-8 border-2 transition-all duration-300 cursor-pointer hover:scale-105 ${
              selectedGame === "freefire"
                ? "border-orange-500 bg-orange-500/20"
                : "border-white/20 hover:border-orange-400"
            }`}
            onClick={() => handleGameSelect("freefire")}
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center mx-auto mb-6">
                <Target className="w-10 h-10 text-white" />
              </div>

              <h2 className="text-3xl font-bold text-white mb-4">Free Fire</h2>

              <p className="text-gray-300 mb-6">
                Get optimized sensitivity settings for Free Fire with device-specific calculations and play style
                matching.
              </p>

              <div className="space-y-2 text-sm text-gray-400 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <span>•</span>
                  <span>General Sensitivity</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>•</span>
                  <span>Red Dot & Scope Settings</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>•</span>
                  <span>Free Look Optimization</span>
                </div>
              </div>

              {isLoading && selectedGame === "freefire" ? (
                <div className="flex items-center justify-center space-x-2 text-orange-400">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-400"></div>
                  <span>Loading...</span>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-3 rounded-lg font-semibold group-hover:shadow-lg transition-shadow">
                  Select Free Fire
                </div>
              )}
            </div>
          </div>

          {/* Call of Duty Mobile */}
          <div
            className={`group relative bg-white/10 backdrop-blur-lg rounded-2xl p-8 border-2 transition-all duration-300 cursor-pointer hover:scale-105 ${
              selectedGame === "codm" ? "border-blue-500 bg-blue-500/20" : "border-white/20 hover:border-blue-400"
            }`}
            onClick={() => handleGameSelect("codm")}
          >
            <div className="text-center">
              <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mx-auto mb-6">
                <Zap className="w-10 h-10 text-white" />
              </div>

              <h2 className="text-3xl font-bold text-white mb-4">Call of Duty</h2>

              <p className="text-gray-300 mb-6">
                Advanced sensitivity calculator for Call of Duty Mobile with comprehensive scope and firing settings.
              </p>

              <div className="space-y-2 text-sm text-gray-400 mb-6">
                <div className="flex items-center justify-center space-x-2">
                  <span>•</span>
                  <span>Camera & ADS Sensitivity</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>•</span>
                  <span>Multiple Scope Settings</span>
                </div>
                <div className="flex items-center justify-center space-x-2">
                  <span>•</span>
                  <span>Firing & Steering Controls</span>
                </div>
              </div>

              {isLoading && selectedGame === "codm" ? (
                <div className="flex items-center justify-center space-x-2 text-blue-400">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-400"></div>
                  <span>Loading...</span>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-6 py-3 rounded-lg font-semibold group-hover:shadow-lg transition-shadow">
                  Select Call of Duty
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12">
          <p className="text-gray-400 text-sm">Both games use the same device database and optimization algorithms</p>
        </div>
      </div>
    </div>
  )
}

export default GameSelection
