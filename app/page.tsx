"use client"

import { useEffect, useState } from "react"
import { DashboardPage } from "@/components/dashboard-page"
import { ThemeProvider } from "@/components/theme-provider"

export default function Home() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <ThemeProvider>
      <DashboardPage />
    </ThemeProvider>
  )
}
