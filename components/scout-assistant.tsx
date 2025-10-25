"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { createPortal } from "react-dom"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MessageCircle, Send, Mic, X, Loader2, Volume2, Copy, ThumbsUp, ThumbsDown } from "lucide-react"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
  isLoading?: boolean
}

export function ScoutAssistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content:
        "Hi! I'm Scout, your site navigator. I can help you find courses, assignments, materials, and answer questions about your dashboard. What would you like to know?",
      timestamp: new Date(),
    },
  ])
  const [input, setInput] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isSending, setIsSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition()
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = false

        recognitionRef.current.onresult = (event: any) => {
          const transcript = Array.from(event.results)
            .map((result: any) => result[0].transcript)
            .join("")
          setInput(transcript)
          setIsListening(false)
        }

        recognitionRef.current.onerror = () => {
          setIsListening(false)
        }
      }
    }
  }, [])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isSending) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsSending(true)

    // Add loading message
    const loadingMessage: Message = {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isLoading: true,
    }
    setMessages((prev) => [...prev, loadingMessage])

    // Simulate assistant response
    setTimeout(() => {
      const responses: { [key: string]: string } = {
        assignment:
          "You have 3 active assignments: Math Problem Set (due in 2 days), Physics Lab Report (due in 5 days), and English Essay (due in 7 days). Would you like details on any of these?",
        course:
          "You're enrolled in 3 courses: Mathematics 101 with Dr. Smith, Physics 201 with Prof. Johnson, and English Literature with Ms. Williams. Which course would you like to know more about?",
        material:
          "You have access to study materials including Calculus Notes, Physics Formulas, and Literature Guides. All materials are available for download in the Study Materials section.",
        schedule:
          "Your today's schedule includes Mathematics at 9:00 AM in room A101, Physics at 10:30 AM in room B205, and English at 1:00 PM in room C310.",
        default: `I can help you navigate the dashboard! You asked: "${input}". Try asking me about assignments, courses, materials, or your schedule.`,
      }

      let response = responses.default
      const lowerInput = input.toLowerCase()

      if (lowerInput.includes("assignment")) response = responses.assignment
      else if (lowerInput.includes("course")) response = responses.course
      else if (lowerInput.includes("material")) response = responses.material
      else if (lowerInput.includes("schedule") || lowerInput.includes("class")) response = responses.schedule

      setMessages((prev) =>
        prev.map((msg) =>
          msg.isLoading
            ? {
                ...msg,
                content: response,
                isLoading: false,
              }
            : msg,
        ),
      )
      setIsSending(false)
    }, 800)
  }

  const handleVoiceInput = () => {
    if (!recognitionRef.current) return

    if (isListening) {
      recognitionRef.current.stop()
      setIsListening(false)
    } else {
      recognitionRef.current.start()
      setIsListening(true)
    }
  }

  const handleCopyMessage = (content: string) => {
    navigator.clipboard.writeText(content)
  }

  const quickQuestions = [
    "What assignments do I have?",
    "Show my schedule",
    "Find study materials",
    "How am I doing in class?",
  ]

  if (!mounted) return null

  const content = (
    <>
      {/* Chat Window - Fixed Position */}
      {isOpen && (
        <div 
          className="!fixed bottom-24 right-6 !z-50 w-[420px] animate-fade-in"
          style={{ position: 'fixed', bottom: '6rem', right: '1.5rem', zIndex: 9999 }}
        >
          <Card className="flex h-[550px] flex-col shadow-2xl border-2 border-primary/20">
            {/* Header - Minimalist */}
            <div className="flex items-center justify-between border-b border-border px-4 py-2.5 bg-card">
              <h3 className="text-sm font-normal text-muted-foreground">Scout Assistant</h3>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setIsOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 p-4">
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-lg px-3 py-2.5 ${
                      message.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-none"
                        : "bg-muted text-foreground rounded-bl-none"
                    }`}
                  >
                    {message.isLoading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">Thinking...</span>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm leading-relaxed">{message.content}</p>
                        {message.role === "assistant" && (
                          <div className="mt-2 flex items-center gap-0.5 opacity-50 hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                              onClick={() => handleCopyMessage(message.content)}
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <Volume2 className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <ThumbsUp className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                              <ThumbsDown className="h-3 w-3" />
                            </Button>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Questions - Compact */}
            {messages.length === 1 && (
              <div className="border-t border-border px-4 py-2 bg-muted/30">
                <p className="text-xs text-muted-foreground mb-1.5">Quick questions:</p>
                <div className="flex flex-wrap gap-1.5">
                  {quickQuestions.map((question) => (
                    <button
                      key={question}
                      onClick={() => {
                        setInput(question)
                      }}
                      className="text-xs rounded-full bg-background border border-border px-2.5 py-1 hover:bg-muted transition-colors text-left"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSendMessage} className="border-t border-border p-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Ask Scout..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  disabled={isSending}
                  className="text-sm h-10"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={handleVoiceInput}
                  className={`h-10 w-10 flex-shrink-0 ${isListening ? "text-red-600 bg-red-50" : ""}`}
                  disabled={isSending}
                >
                  <Mic className="h-4 w-4" />
                </Button>
                <Button type="submit" size="icon" className="h-10 w-10 flex-shrink-0" disabled={isSending || !input.trim()}>
                  {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Floating Button - Fixed Position */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="!fixed bottom-6 right-6 !z-50 h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 bg-primary hover:bg-primary/90"
        style={{ position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 9999 }}
        size="icon"
        aria-label="Toggle Scout Assistant"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    </>
  )

  return createPortal(content, document.body)
}
