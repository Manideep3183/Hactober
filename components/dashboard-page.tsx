"use client"

import { useState, useEffect } from "react"
import { TopBar } from "./top-bar"
import { StudentView } from "./student-view"
import { TeacherView } from "./teacher-view"
import { RAGFlow } from "./rag-flow"
import { ScoutAssistant } from "./scout-assistant"

type UserRole = "student" | "teacher"

export function DashboardPage() {
  const [role, setRole] = useState<UserRole>("student")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    // In production, this would come from authentication
    // For demo, we'll use localStorage or default to student
    const savedRole = localStorage.getItem("userRole") as UserRole | null
    if (savedRole) {
      setRole(savedRole)
    }
    setMounted(true)
  }, [])

  const handleRoleChange = (newRole: UserRole) => {
    setRole(newRole)
    localStorage.setItem("userRole", newRole)
    // Announce role change to screen readers
    const announcement = `Switched to ${newRole} view`
    const ariaLive = document.createElement("div")
    ariaLive.setAttribute("role", "status")
    ariaLive.setAttribute("aria-live", "polite")
    ariaLive.className = "sr-only"
    ariaLive.textContent = announcement
    document.body.appendChild(ariaLive)
    setTimeout(() => ariaLive.remove(), 1000)
  }

  if (!mounted) return null

  return (
    <div className="min-h-screen bg-background text-foreground">
      <TopBar role={role} onRoleChange={handleRoleChange} />

      <main className="flex-1" role="main">
        {role === "student" ? <StudentView /> : <TeacherView />}
      </main>

      {/* RAG Flow - Sticky bottom-center button */}
      <RAGFlow />

      {/* Scout Assistant - Chatbot */}
      <ScoutAssistant />
    </div>
  )
}
