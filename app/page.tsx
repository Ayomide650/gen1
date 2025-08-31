"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { AuthProvider, useAuth } from "../contexts/AuthContext"
import { ThemeProvider } from "../contexts/ThemeContext"
import Header from "../components/Header"
import AuthPage from "../components/AuthPage"
import UserDashboard from "../components/UserDashboard"
import AdminDashboard from "../components/AdminDashboard"
import LandingPage from "../components/LandingPage"
import GameSelection from "../components/GameSelection"

const AppContent: React.FC = () => {
  const { user, loading } = useAuth()
  const [mounted, setMounted] = useState(false)
  const [showLanding, setShowLanding] = useState(true)
  const [selectedGame, setSelectedGame] = useState<"freefire" | "codm" | null>(null)

  useEffect(() => {
    setMounted(true)

    // Handle ServiceWorker errors gracefully
    if (typeof window !== "undefined") {
      window.addEventListener("error", (event) => {
        if (event.message?.includes("ServiceWorker") || event.message?.includes("__v0_sw.js")) {
          // Suppress ServiceWorker errors in v0 preview
          event.preventDefault()
          console.warn("ServiceWorker error suppressed (v0 preview environment)")
        }
      })
    }
  }, [])

  const handleGetStarted = () => {
    setShowLanding(false)
  }

  const handleGameSelect = (game: "freefire" | "codm") => {
    setSelectedGame(game)
  }

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
      </div>
    )
  }

  // Show landing page first
  if (showLanding) {
    return <LandingPage onGetStarted={handleGetStarted} />
  }

  // Show auth page if not logged in
  if (!user) {
    return <AuthPage />
  }

  // Show game selection if no game is selected
  if (!selectedGame) {
    return <GameSelection onGameSelect={handleGameSelect} />
  }

  // Show dashboard based on user role and selected game
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      <main className="py-6">
        {user.role === "admin" ? (
          <AdminDashboard selectedGame={selectedGame} />
        ) : (
          <UserDashboard selectedGame={selectedGame} />
        )}
      </main>
    </div>
  )
}

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
