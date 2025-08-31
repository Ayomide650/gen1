"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { supabase } from "../lib/supabase"
import type { DeviceInfo } from "../types"

interface ReviewModalProps {
  isOpen: boolean
  onClose: () => void
  device: DeviceInfo | null
  settings?: any
}

const ReviewModal: React.FC<ReviewModalProps> = ({ isOpen, onClose, device, settings }) => {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitMessage, setSubmitMessage] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user || !device) {
      setSubmitMessage("Please log in and select a device first.")
      return
    }

    if (rating === 0) {
      setSubmitMessage("Please select a rating.")
      return
    }

    setIsSubmitting(true)
    setSubmitMessage("")

    try {
      // Use the RPC function to insert the review
      const { data, error } = await supabase.rpc("insert_review", {
        p_user_id: user.id,
        p_username: user.username,
        p_device_name: device.name,
        p_rating: rating,
        p_comment: comment.trim() || null,
      })

      if (error) {
        console.error("Error submitting review:", error)
        setSubmitMessage("Failed to submit review. Please try again.")
      } else if (data && data.success) {
        setSubmitMessage("Review submitted successfully! Thank you for your feedback.")
        setTimeout(() => {
          setRating(0)
          setComment("")
          setSubmitMessage("")
          onClose()
        }, 2000)
      } else {
        setSubmitMessage(data?.error || "Failed to submit review. Please try again.")
      }
    } catch (error) {
      console.error("Error submitting review:", error)
      setSubmitMessage("Failed to submit review. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleStarClick = (starRating: number) => {
    setRating(starRating)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Rate Your Experience</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {device && (
          <div className="mb-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <p className="text-sm text-gray-600 dark:text-gray-400">Device:</p>
            <p className="font-medium text-gray-900 dark:text-white">{device.name}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Rating</label>
            <div className="flex space-x-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => handleStarClick(star)}
                  className={`w-8 h-8 ${
                    star <= rating ? "text-yellow-400 fill-current" : "text-gray-300 dark:text-gray-600"
                  } hover:text-yellow-400 transition-colors`}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Comment (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
              rows={3}
              placeholder="Share your experience with these sensitivity settings..."
            />
          </div>

          {submitMessage && (
            <div
              className={`p-3 rounded-md ${
                submitMessage.includes("successfully")
                  ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800"
                  : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800"
              }`}
            >
              {submitMessage}
            </div>
          )}

          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || rating === 0}
              className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-md transition-colors disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ReviewModal
