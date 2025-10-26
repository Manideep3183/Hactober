"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { TopBar } from "@/components/top-bar"
import { Loader2, FolderOpen, FileText, Upload, Download, Trash2, Eye } from "lucide-react"

export default function TeacherStudyMaterialsPage() {
  const router = useRouter()
  const { user, loading } = useAuth()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
    if (!loading && user && user.role !== 'teacher') {
      router.push('/')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!user || user.role !== 'teacher') return null

  const materials = [
    {
      id: 1,
      title: "Lecture Notes - Week 1",
      course: "Artificial Intelligence 101",
      type: "PDF",
      size: "2.5 MB",
      uploadedAt: "Oct 15, 2025",
      downloads: 24,
    },
    {
      id: 2,
      title: "Physics Lab Manual",
      course: "Physics 201",
      type: "PDF",
      size: "5.8 MB",
      uploadedAt: "Oct 10, 2025",
      downloads: 32,
    },
    {
      id: 3,
      title: "Chemistry Reference Guide",
      course: "Chemistry 150",
      type: "PDF",
      size: "3.2 MB",
      uploadedAt: "Oct 12, 2025",
      downloads: 25,
    },
    {
      id: 4,
      title: "Algorithm Design Tutorial",
      course: "Computer Science 101",
      type: "PDF",
      size: "4.1 MB",
      uploadedAt: "Oct 18, 2025",
      downloads: 28,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <TopBar role="teacher" />
      
      <main className="p-6 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <FolderOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Study Materials</h1>
                <p className="text-muted-foreground">View and manage uploaded study materials</p>
              </div>
            </div>
            <Button className="gap-2">
              <Upload className="h-4 w-4" />
              Upload New Material
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4 mb-8">
          <Card className="p-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Materials</p>
              <p className="text-2xl font-bold mt-1">{materials.length}</p>
            </div>
          </Card>
          <Card className="p-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Downloads</p>
              <p className="text-2xl font-bold mt-1 text-blue-600">
                {materials.reduce((sum, m) => sum + m.downloads, 0)}
              </p>
            </div>
          </Card>
          <Card className="p-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Size</p>
              <p className="text-2xl font-bold mt-1">15.6 MB</p>
            </div>
          </Card>
          <Card className="p-6">
            <div>
              <p className="text-sm text-muted-foreground">Last Upload</p>
              <p className="text-sm font-bold mt-1">Oct 18, 2025</p>
            </div>
          </Card>
        </div>

        {/* Materials List */}
        <div className="grid gap-4">
          {materials.map((material) => (
            <Card key={material.id} className="p-6 hover:shadow-lg transition-all">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30">
                    <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg mb-1">{material.title}</h3>
                    <p className="text-sm text-muted-foreground mb-2">{material.course}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span>{material.type}</span>
                      <span>•</span>
                      <span>{material.size}</span>
                      <span>•</span>
                      <span>Uploaded: {material.uploadedAt}</span>
                      <span>•</span>
                      <span className="text-blue-600 dark:text-blue-400 font-medium">
                        {material.downloads} downloads
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  )
}
