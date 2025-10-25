"use client"

import { useState } from "react"
import Link from "next/link"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, BookOpen, BarChart3, MessageSquare, Clock, MapPin, Sparkles, TrendingUp, Award } from "lucide-react"

export function StudentView() {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div className="space-y-8 p-6">
      <section className="animate-fade-in" aria-labelledby="greeting-heading">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-500 dark:from-slate-900 dark:via-purple-900 dark:to-violet-900 p-8 text-white shadow-2xl transform hover:scale-[1.01] transition-all duration-500 border border-white/20 dark:border-purple-500/30">
          {/* Animated background elements */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 dark:bg-purple-500/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/20 dark:bg-violet-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
          
          {/* Content */}
          <div className="relative z-10 flex flex-col items-center text-center space-y-4">
            <div className="inline-flex items-center gap-2 bg-white/20 dark:bg-purple-500/30 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/30 dark:border-purple-400/50">
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span className="text-xs font-semibold">Student Dashboard</span>
            </div>
            
            <div className="space-y-2">
              <h2 id="greeting-heading" className="text-3xl md:text-4xl font-bold tracking-tight animate-slide-up">
                Welcome back, <span className="text-yellow-300 dark:text-yellow-400">Alex!</span>
              </h2>
              <p className="text-base text-white/90 font-medium animate-slide-up" style={{ animationDelay: "100ms" }}>
                You have <span className="text-yellow-300 dark:text-yellow-400 font-bold">3 assignments</span> due this week
              </p>
            </div>

            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl mt-4 animate-slide-up" style={{ animationDelay: "200ms" }}>
              <div className="bg-white/10 dark:bg-purple-500/20 backdrop-blur-md rounded-xl p-3 border border-white/20 dark:border-purple-400/30 hover:bg-white/20 dark:hover:bg-purple-500/30 transition-all duration-300 hover:scale-105 cursor-pointer group">
                <div className="flex items-center gap-2">
                  <div className="bg-yellow-400/20 dark:bg-yellow-500/30 p-2 rounded-lg group-hover:bg-yellow-400/30 dark:group-hover:bg-yellow-500/40 transition-colors">
                    <Award className="h-5 w-5 text-yellow-300 dark:text-yellow-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-bold">85%</p>
                    <p className="text-xs text-white/80">Overall Grade</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/10 dark:bg-purple-500/20 backdrop-blur-md rounded-xl p-3 border border-white/20 dark:border-purple-400/30 hover:bg-white/20 dark:hover:bg-purple-500/30 transition-all duration-300 hover:scale-105 cursor-pointer group">
                <div className="flex items-center gap-2">
                  <div className="bg-green-400/20 dark:bg-green-500/30 p-2 rounded-lg group-hover:bg-green-400/30 dark:group-hover:bg-green-500/40 transition-colors">
                    <TrendingUp className="h-5 w-5 text-green-300 dark:text-green-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-bold">15</p>
                    <p className="text-xs text-white/80">Completed</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white/10 dark:bg-purple-500/20 backdrop-blur-md rounded-xl p-3 border border-white/20 dark:border-purple-400/30 hover:bg-white/20 dark:hover:bg-purple-500/30 transition-all duration-300 hover:scale-105 cursor-pointer group">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-400/20 dark:bg-blue-500/30 p-2 rounded-lg group-hover:bg-blue-400/30 dark:group-hover:bg-blue-500/40 transition-colors">
                    <BookOpen className="h-5 w-5 text-blue-300 dark:text-blue-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-bold">6</p>
                    <p className="text-xs text-white/80">Materials</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="animate-slide-up" style={{ animationDelay: "100ms" }} aria-labelledby="schedule-heading">
        <div className="flex items-center justify-between">
          <h3 id="schedule-heading" className="text-xl font-semibold">
            Today's Schedule
          </h3>
          <Button variant="ghost" size="sm">
            <Calendar className="mr-2 h-4 w-4" aria-hidden="true" />
            View Full Schedule
          </Button>
        </div>
        <Card className="mt-4 p-6 border-l-4 border-l-primary bg-gradient-to-br from-card to-primary/5">
          <div className="space-y-4">
            {[
              { time: "09:00 AM", subject: "Mathematics", room: "A101", instructor: "Dr. Smith" },
              { time: "10:30 AM", subject: "Physics", room: "B205", instructor: "Prof. Johnson" },
              { time: "01:00 PM", subject: "English", room: "C310", instructor: "Ms. Williams" },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between rounded-lg border border-border p-4 hover:bg-primary/10 dark:hover:bg-primary/20 transition-all duration-300 focus-within:ring-2 focus-within:ring-primary group"
                role="article"
                aria-label={`${item.subject} class at ${item.time} in room ${item.room}`}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="rounded-lg bg-primary/10 dark:bg-primary/20 p-3 group-hover:bg-primary/20 dark:group-hover:bg-primary/30 transition-colors"
                    aria-hidden="true"
                  >
                    <Clock className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold group-hover:text-primary transition-colors">{item.subject}</p>
                    <p className="text-sm text-muted-foreground">{item.instructor}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{item.time}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    {item.room}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="animate-slide-up" style={{ animationDelay: "200ms" }} aria-labelledby="assignments-heading">
        <div className="flex items-center justify-between">
          <h3 id="assignments-heading" className="text-xl font-semibold">
            Active Assignments
          </h3>
          <Link href="/assignments">
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </Link>
        </div>
        <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
          {[
            { title: "Math Problem Set", due: "Due in 2 days", progress: 60, daysLeft: 2 },
            { title: "Physics Lab Report", due: "Due in 5 days", progress: 30, daysLeft: 5 },
            { title: "English Essay", due: "Due in 7 days", progress: 0, daysLeft: 7 },
          ].map((assignment, idx) => (
            <Card
              key={idx}
              className="min-w-80 flex-shrink-0 p-6 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer focus-within:ring-2 focus-within:ring-accent border-t-4 border-t-accent hover:border-t-accent/80 bg-gradient-to-br from-card to-accent/10"
              role="article"
              aria-label={`${assignment.title}, ${assignment.due}, ${assignment.progress}% complete`}
            >
              <div className="flex items-start justify-between">
                <h4 className="font-semibold">{assignment.title}</h4>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${
                    assignment.daysLeft <= 2
                      ? "bg-red-100 text-red-800 dark:bg-destructive/30 dark:text-destructive-foreground border border-red-300 dark:border-destructive/30"
                      : assignment.daysLeft <= 4
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-500/30 dark:text-yellow-300 border border-yellow-300 dark:border-yellow-500/30"
                        : "bg-green-100 text-green-800 dark:bg-green-500/30 dark:text-green-300 border border-green-300 dark:border-green-500/30"
                  }`}
                  aria-label={`${assignment.daysLeft} days remaining`}
                >
                  {assignment.daysLeft}d left
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{assignment.due}</p>
              <div className="mt-4 space-y-2">
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-accent to-accent/70 transition-all"
                    style={{ width: `${assignment.progress}%` }}
                    role="progressbar"
                    aria-valuenow={assignment.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${assignment.progress}% complete`}
                  />
                </div>
                <p className="text-xs text-muted-foreground">{assignment.progress}% complete</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full bg-purple-50 dark:bg-accent/20 border-purple-300 dark:border-accent/30 hover:bg-purple-100 dark:hover:bg-accent/30 text-purple-900 dark:text-accent-foreground hover:text-purple-900 dark:hover:text-accent-foreground font-medium"
              >
                Continue Working
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section className="animate-slide-up" style={{ animationDelay: "300ms" }} aria-labelledby="materials-heading">
        <div className="flex items-center justify-between">
          <h3 id="materials-heading" className="text-xl font-semibold">
            Study Materials
          </h3>
          <Link href="/materials">
            <Button variant="ghost" size="sm">
              <BookOpen className="mr-2 h-4 w-4" aria-hidden="true" />
              Browse All
            </Button>
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            { title: "Calculus Notes", type: "PDF", size: "2.4 MB", course: "Mathematics" },
            { title: "Physics Formulas", type: "PDF", size: "1.8 MB", course: "Physics" },
            { title: "Literature Guide", type: "PDF", size: "3.2 MB", course: "English" },
          ].map((material, idx) => (
            <Card
              key={idx}
              className="p-4 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer group focus-within:ring-2 focus-within:ring-secondary border-r-4 border-r-secondary hover:border-r-secondary/80 bg-gradient-to-br from-card to-secondary/10"
              role="article"
              aria-label={`${material.title}, ${material.size}`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="font-medium group-hover:text-secondary transition-colors">
                    {material.title}
                  </p>
                  <p className="text-xs text-muted-foreground">{material.course}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{material.size}</p>
                </div>
                <span className="text-xs font-semibold text-teal-900 dark:text-secondary-foreground bg-teal-100 dark:bg-secondary/30 px-2 py-1 rounded border border-teal-300 dark:border-secondary/30">
                  {material.type}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="mt-3 w-full bg-teal-50 dark:bg-secondary/20 border-teal-300 dark:border-secondary/30 hover:bg-teal-100 dark:hover:bg-secondary/30 text-teal-900 dark:text-secondary-foreground hover:text-teal-900 dark:hover:text-secondary-foreground font-medium"
              >
                Download
              </Button>
            </Card>
          ))}
        </div>
      </section>

      <section className="animate-slide-up" style={{ animationDelay: "400ms" }} aria-labelledby="performance-heading">
        <div className="flex items-center justify-between">
          <h3 id="performance-heading" className="text-xl font-semibold">
            Your Performance
          </h3>
          <Link href="/analytics">
            <Button variant="ghost" size="sm">
              <BarChart3 className="mr-2 h-4 w-4" aria-hidden="true" />
              Detailed Report
            </Button>
          </Link>
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            { label: "Average Score", value: "87%", color: "from-primary to-primary/70", icon: "📊", borderColor: "border-l-primary" },
            { label: "Assignments Done", value: "12/15", color: "from-secondary to-secondary/70", icon: "✓", borderColor: "border-l-secondary" },
            { label: "Attendance", value: "95%", color: "from-accent to-accent/70", icon: "📍", borderColor: "border-l-accent" },
          ].map((stat, idx) => (
            <Card
              key={idx}
              className={`p-6 hover:shadow-2xl hover:-translate-y-2 hover:scale-105 transition-all duration-300 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary bg-gradient-to-br from-card to-primary/5 border-l-4 ${stat.borderColor} cursor-pointer group`}
              role="article"
              aria-label={`${stat.label}: ${stat.value}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className={`mt-2 text-3xl font-bold bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                    {stat.value}
                  </p>
                </div>
                <span className="text-2xl" aria-hidden="true">
                  {stat.icon}
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="animate-slide-up" style={{ animationDelay: "500ms" }} aria-labelledby="feedback-heading">
        <div className="flex items-center justify-between">
          <h3 id="feedback-heading" className="text-xl font-semibold">
            Recent Feedback
          </h3>
          <Button variant="ghost" size="sm">
            <MessageSquare className="mr-2 h-4 w-4" aria-hidden="true" />
            View All
          </Button>
        </div>
        <Card className="mt-4 p-6 border-l-4 border-l-pink-500">
          <div className="space-y-4">
            {[
              {
                teacher: "Dr. Smith",
                subject: "Mathematics",
                feedback: "Great work on the last assignment! Keep it up.",
                date: "2 days ago",
              },
              {
                teacher: "Ms. Johnson",
                subject: "Physics",
                feedback: "Please review the lab procedures before next class.",
                date: "1 week ago",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-border p-4 hover:bg-pink-50 dark:hover:bg-pink-950/20 transition-colors focus-within:ring-2 focus-within:ring-pink-500"
                role="article"
                aria-label={`Feedback from ${item.teacher} about ${item.subject}`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold">{item.teacher}</p>
                    <p className="text-sm text-muted-foreground">{item.subject}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                </div>
                <p className="mt-2 text-sm">{item.feedback}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  )
}
