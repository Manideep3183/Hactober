"use client"

import { useState, useMemo, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  ArrowLeft,
  BookOpen,
  Download,
  Eye,
  FileText,
  Search,
  Filter,
  Calendar,
  User,
  Moon,
  Sun,
} from "lucide-react"
import Link from "next/link"
import { useTheme } from "@/components/theme-provider"

export default function MaterialsPage() {
  const { theme, toggleTheme } = useTheme()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const [viewingMaterial, setViewingMaterial] = useState<number | null>(null)

  const materials = useMemo(() => [
    {
      id: 1,
      title: "Calculus Integration Techniques",
      course: "Mathematics 101",
      type: "PDF",
      size: "2.4 MB",
      pages: 15,
      uploadDate: "2025-10-20",
      instructor: "Dr. Smith",
      description: "Comprehensive guide to integration techniques including substitution, integration by parts, partial fractions, and trigonometric substitution.",
      topics: ["Substitution", "Integration by Parts", "Partial Fractions", "Trig Substitution"],
      downloads: 45,
    },
    {
      id: 2,
      title: "Physics Formulas Reference Sheet",
      course: "Physics 201",
      type: "PDF",
      size: "1.8 MB",
      pages: 8,
      uploadDate: "2025-10-18",
      instructor: "Prof. Johnson",
      description: "Quick reference sheet containing all essential physics formulas for mechanics, thermodynamics, and electromagnetism.",
      topics: ["Mechanics", "Thermodynamics", "Electromagnetism", "Waves"],
      downloads: 67,
    },
    {
      id: 3,
      title: "Literature Guide - Shakespearean Plays",
      course: "English Literature",
      type: "PDF",
      size: "3.2 MB",
      pages: 22,
      uploadDate: "2025-10-15",
      instructor: "Ms. Williams",
      description: "Detailed analysis and study guide for major Shakespearean plays including Hamlet, Macbeth, and Romeo & Juliet.",
      topics: ["Hamlet", "Macbeth", "Romeo & Juliet", "Themes", "Character Analysis"],
      downloads: 32,
    },
    {
      id: 4,
      title: "Chemistry: Periodic Table Guide",
      course: "Chemistry 150",
      type: "PDF",
      size: "2.1 MB",
      pages: 12,
      uploadDate: "2025-10-12",
      instructor: "Dr. Brown",
      description: "Complete guide to the periodic table including element properties, trends, and real-world applications.",
      topics: ["Element Properties", "Periodic Trends", "Groups & Periods"],
      downloads: 54,
    },
    {
      id: 5,
      title: "Biology Cell Structure Diagrams",
      course: "Biology 101",
      type: "PDF",
      size: "4.5 MB",
      pages: 18,
      uploadDate: "2025-10-10",
      instructor: "Dr. Davis",
      description: "Detailed diagrams and explanations of cell structures for both prokaryotic and eukaryotic cells.",
      topics: ["Cell Membrane", "Organelles", "Prokaryotic vs Eukaryotic"],
      downloads: 41,
    },
    {
      id: 6,
      title: "Linear Algebra Fundamentals",
      course: "Mathematics 201",
      type: "PDF",
      size: "3.8 MB",
      pages: 25,
      uploadDate: "2025-10-08",
      instructor: "Dr. Smith",
      description: "Introduction to linear algebra covering vectors, matrices, determinants, and eigenvalues.",
      topics: ["Vectors", "Matrices", "Determinants", "Eigenvalues"],
      downloads: 38,
    },
  ], [])

  const filteredMaterials = useMemo(() => 
    materials.filter((material) => {
      const matchesSearch =
        material.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        material.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        material.topics.some((topic) => topic.toLowerCase().includes(searchQuery.toLowerCase()))
      const matchesType = selectedType === "all" || material.type.toLowerCase() === selectedType.toLowerCase()
      return matchesSearch && matchesType
    }),
    [materials, searchQuery, selectedType]
  )

  const handleDownload = useCallback((material: any) => {
    console.log(`Downloading: ${material.title}`)
    // Implement actual download logic
  }, [])

  const handleView = useCallback((materialId: number) => {
    setViewingMaterial(materialId)
  }, [])

  const currentMaterial = useMemo(() => 
    materials.find((m) => m.id === viewingMaterial),
    [materials, viewingMaterial]
  )

  return (
    <div className="min-h-screen bg-background">
      {viewingMaterial && currentMaterial ? (
        // Material Viewer
        <div className="flex flex-col h-screen">
          <div className="border-b border-border bg-card/95 backdrop-blur-sm px-6 py-4">
            <div className="container mx-auto flex items-center justify-between">
              <div>
                <Button variant="ghost" size="sm" onClick={() => setViewingMaterial(null)} className="mb-2">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Materials
                </Button>
                <h1 className="text-2xl font-bold">{currentMaterial.title}</h1>
                <p className="text-sm text-muted-foreground">{currentMaterial.course}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button onClick={() => handleDownload(currentMaterial)}>
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                  className="hover:bg-muted transition-colors"
                >
                  {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </Button>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-hidden">
            <div className="container mx-auto h-full p-6">
              <Card className="h-full flex items-center justify-center bg-muted/30">
                <div className="text-center">
                  <FileText className="h-24 w-24 text-muted-foreground mx-auto mb-4" />
                  <p className="text-lg font-medium">PDF Viewer</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    {currentMaterial.pages} pages • {currentMaterial.size}
                  </p>
                  <p className="text-xs text-muted-foreground mt-4 max-w-md">
                    PDF viewer would be embedded here. In production, use a library like react-pdf or pdf.js
                  </p>
                </div>
              </Card>
            </div>
          </div>
        </div>
      ) : (
        // Materials List
        <>
          {/* Header */}
          <div className="border-b border-border bg-card/95 backdrop-blur-sm sticky top-0 z-40">
            <div className="container mx-auto px-6 py-6">
              <div className="flex items-start justify-between mb-4">
                <Link href="/">
                  <Button variant="ghost" size="sm">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={toggleTheme}
                  aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
                  className="hover:bg-muted transition-colors"
                >
                  {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                </Button>
              </div>
              <h1 className="text-3xl font-bold">Study Materials</h1>
              <p className="text-muted-foreground mt-2">Access all your learning resources in one place</p>
            </div>
          </div>

          {/* Filters and Search */}
          <div className="container mx-auto px-6 py-6">
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search materials by title, course, or topic..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  variant={selectedType === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType("all")}
                >
                  All Types
                </Button>
                <Button
                  variant={selectedType === "pdf" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedType("pdf")}
                >
                  PDF
                </Button>
              </div>
            </div>

            {/* Materials Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredMaterials.map((material) => (
                <Card key={material.id} className="p-6 hover:shadow-lg transition-shadow flex flex-col">
                  <div className="flex items-start justify-between mb-4">
                    <div className="rounded-lg bg-primary/10 p-3">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <Badge variant="secondary">{material.type}</Badge>
                  </div>

                  <h3 className="text-lg font-semibold mb-2">{material.title}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{material.course}</p>

                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{material.description}</p>

                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {material.topics.slice(0, 3).map((topic, idx) => (
                      <Badge key={idx} variant="outline" className="text-xs">
                        {topic}
                      </Badge>
                    ))}
                    {material.topics.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{material.topics.length - 3}
                      </Badge>
                    )}
                  </div>

                  <div className="mt-auto space-y-3">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <FileText className="h-3 w-3" />
                        <span>{material.pages} pages</span>
                      </div>
                      <span>{material.size}</span>
                      <div className="flex items-center gap-1">
                        <Download className="h-3 w-3" />
                        <span>{material.downloads}</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      <div className="flex items-center gap-1 mb-1">
                        <User className="h-3 w-3" />
                        <span>{material.instructor}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>Uploaded {new Date(material.uploadDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1"
                        onClick={() => handleView(material.id)}
                      >
                        <Eye className="mr-2 h-4 w-4" />
                        View
                      </Button>
                      <Button size="sm" className="flex-1" onClick={() => handleDownload(material)}>
                        <Download className="mr-2 h-4 w-4" />
                        Download
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {filteredMaterials.length === 0 && (
              <div className="text-center py-12">
                <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium">No materials found</p>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your search or filters</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
