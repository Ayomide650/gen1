"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import Image from "next/image"

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true)
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  })
  const [localError, setLocalError] = useState("")

  const { signIn, signUp, loading, error: authError } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError("")

    try {
      if (isLogin) {
        if (!formData.username.trim() || !formData.password.trim()) {
          setLocalError("Username and password are required")
          return
        }
        console.log("Attempting sign in with username:", formData.username)
        await signIn(formData.username, formData.password)
      } else {
        if (!formData.username.trim() || !formData.password.trim()) {
          setLocalError("Username and password are required")
          return
        }
        if (formData.username.length < 3) {
          setLocalError("Username must be at least 3 characters")
          return
        }
        if (formData.password.length < 6) {
          setLocalError("Password must be at least 6 characters")
          return
        }
        console.log("Attempting sign up with username:", formData.username)
        await signUp(formData.username, formData.password)
      }
    } catch (err: any) {
      console.error("Auth error:", err)
      setLocalError(err.message || "An error occurred")
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const resetForm = () => {
    setFormData({ username: "", password: "" })
    setLocalError("")
  }

  const displayError = localError || authError

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      {/* Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Subtle particles */}
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${8 + Math.random() * 4}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 8}s`,
            }}
          />
        ))}

        {/* Gradient orbs */}
        <div
          className="absolute opacity-10 w-96 h-96 rounded-full blur-3xl"
          style={{
            top: "10%",
            left: "10%",
            background: "radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%)",
            animation: "pulse 15s ease-in-out infinite",
          }}
        />
        <div
          className="absolute opacity-10 w-96 h-96 rounded-full blur-3xl"
          style={{
            bottom: "10%",
            right: "10%",
            background: "radial-gradient(circle, rgba(147, 51, 234, 0.3) 0%, transparent 70%)",
            animation: "pulse 20s ease-in-out infinite reverse",
          }}
        />
      </div>

      {/* Content */}
      <div className="max-w-md w-full relative z-10">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-md rounded-2xl mb-6 shadow-2xl border border-white/20">
            <Image src="/images/firekid-logo.webp" alt="Sensi-Gen Logo" width={48} height={48} className="rounded-lg" />
          </div>
          <h1 className="text-4xl font-bold mb-3 text-white drop-shadow-lg">Sensi-Gen</h1>
          <p className="text-white/80 text-lg">Free fire X Codm generator</p>
        </div>

        {/* Auth Form */}
        <div className="bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl p-8 border border-white/10">
          <div className="mb-6">
            <div className="flex rounded-lg bg-white/5 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true)
                  resetForm()
                }}
                className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                  isLogin
                    ? "bg-white/10 text-white shadow-lg border border-white/20"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(false)
                  resetForm()
                }}
                className={`flex-1 py-3 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                  !isLogin
                    ? "bg-white/10 text-white shadow-lg border border-white/20"
                    : "text-white/70 hover:text-white hover:bg-white/5"
                }`}
              >
                Sign Up
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-white/90 mb-2">
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm rounded-lg text-white placeholder-white/50 border border-white/10 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all duration-200"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                className="w-full px-4 py-3 bg-white/5 backdrop-blur-sm rounded-lg text-white placeholder-white/50 border border-white/10 focus:border-white/30 focus:outline-none focus:ring-2 focus:ring-white/20 transition-all duration-200"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
              />
            </div>

            {displayError && (
              <div className="bg-red-500/20 border border-red-300/30 rounded-lg p-4 backdrop-blur-sm">
                <div className="text-red-100 text-sm">{displayError}</div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg border border-white/20 hover:border-white/30 backdrop-blur-sm"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Loading...
                </div>
              ) : isLogin ? (
                "Sign In"
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          {/* VIP Notice */}
          <div className="mt-6 p-4 bg-white/5 border border-white/10 rounded-lg backdrop-blur-sm">
            <div className="text-white/90 text-sm">
              <p className="font-medium">🎫 Want VIP Access?</p>
              <p className="text-white/70 mt-1">
                Use redeem codes to unlock unlimited generations and exclusive features!
              </p>
            </div>
          </div>

          {/* Connection Status */}
          <div className="mt-4 p-3 bg-black/20 rounded-lg backdrop-blur-sm border border-white/5">
            <p className="text-xs text-white/50 text-center">Don't forget your password, that's all we have to say</p>
          </div>
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
            opacity: 0.2;
          }
          50% {
            transform: translateY(-30px);
            opacity: 0.5;
          }
        }
        
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 0.1;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.2;
          }
        }
      `}</style>
    </div>
  )
}

export default AuthPage
