"use client"

import type React from "react"
import { useState } from "react"
import { ArrowRight, Zap, Shield, Users, Star, ExternalLink } from "lucide-react"

interface LandingPageProps {
  onGetStarted: () => void
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  const [isLoading, setIsLoading] = useState(false)

  const handleGetStarted = () => {
    setIsLoading(true)
    setTimeout(() => {
      onGetStarted()
      setIsLoading(false)
    }, 500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Perfect Your
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                {" "}
                Sensitivity
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Get personalized sensitivity settings for your device.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={handleGetStarted}
                disabled={isLoading}
                className="group bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:opacity-70 shadow-lg"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Loading...</span>
                  </div>
                ) : (
                  <div className="flex items-center space-x-2">
                    <span>Get Started Free</span>
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </button>
              <div className="flex items-center space-x-2 text-gray-300">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="text-sm">Trusted by gamers</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Why Choose Our Generator?</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Device-specific optimization for the perfect gaming experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Device Optimization</h3>
              <p className="text-gray-300">
                Personalized settings based on your device's screen size, refresh rate, and performance capabilities.
              </p>
              <img
                src="/images/feature-1.jpg"
                alt="Device optimization feature"
                className="w-full h-32 object-cover rounded-lg mt-4"
              />
            </div>

            {/* Feature 2 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-4">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Play Style Matching</h3>
              <p className="text-gray-300">
                Choose from aggressive, balanced, or precise play styles to get settings that match your gameplay.
              </p>
              <img
                src="/images/feature-2.jpg"
                alt="Play style matching feature"
                className="w-full h-32 object-cover rounded-lg mt-4"
              />
            </div>

            {/* Feature 3 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">Community Driven</h3>
              <p className="text-gray-300">
                Settings refined by thousands of players and continuously updated based on community feedback.
              </p>
              <img
                src="/images/feature-3.jpg"
                alt="Community driven feature"
                className="w-full h-32 object-cover rounded-lg mt-4"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Device Compatibility */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Works With Your Device</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Supporting thousands of devices from all major manufacturers with regular updates.
            </p>
          </div>

          <div className="relative">
            <img
              src="/images/device-compatibility.jpg"
              alt="Device compatibility showcase"
              className="w-full max-w-4xl mx-auto rounded-xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/30 to-transparent rounded-xl"></div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-12 text-center">
            <div>
              <div className="text-3xl font-bold text-white">1000+</div>
              <div className="text-gray-300">Supported Devices</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">Over 100+</div>
              <div className="text-gray-300">Active Users</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">Over 100K+</div>
              <div className="text-gray-300">Settings Generated</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-white">4.9★</div>
              <div className="text-gray-300">User Rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* About the Creators */}
      <div className="py-20 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">About the Creators</h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Meet the passionate gamers behind this sensitivity generator.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Firekid846 */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center space-x-4 mb-4">
                <img src="/images/firekid-logo.webp" alt="Firekid846" className="w-16 h-16 rounded-full object-cover" />
                <div>
                  <h3 className="text-xl font-semibold text-white">Firekid846</h3>
                  <p className="text-blue-400">Lead Developer & Gaming Enthusiast</p>
                </div>
              </div>
              <p className="text-gray-300 mb-4">
                Passionate mobile gamer with years of experience in competitive gaming. Specializes in sensitivity
                optimization and device performance analysis.
              </p>
              <a
                href="https://discord.gg/7vbN5EfeUa"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors"
              >
                <span>Join Discord Server</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

            {/* Wotax exe */}
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <div className="flex items-center space-x-4 mb-4">
                <img src="/images/wotax-avatar.jpg" alt="Wotax exe" className="w-16 h-16 rounded-full object-cover" />
                <div>
                  <h3 className="text-xl font-semibold text-white">Wotax exe</h3>
                  <p className="text-purple-400">Co-Developer & Community Manager</p>
                </div>
              </div>
              <p className="text-gray-300 mb-4">
                Expert in mobile gaming mechanics and community engagement. Focuses on user experience and algorithm
                refinement based on player feedback.
              </p>
              <a
                href="https://discord.gg/PawuaMdjsc"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 text-purple-400 hover:text-purple-300 transition-colors"
              >
                <span>Join Discord Server</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Ready to Improve Your Aim?</h2>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of players who have already optimized their sensitivity settings.
          </p>
          <button
            onClick={handleGetStarted}
            disabled={isLoading}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold py-4 px-8 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:scale-100 disabled:opacity-70 shadow-lg"
          >
            {isLoading ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Loading...</span>
              </div>
            ) : (
              "Start Optimizing Now"
            )}
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900/70 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-300">
              © 2025 Sensi Gen. Built by gamers, for gamers. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
