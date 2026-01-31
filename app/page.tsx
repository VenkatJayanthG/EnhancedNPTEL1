'use client'

import { useState } from 'react'
import { GraduationCap, BarChart3, RefreshCw, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { LearnerCourse } from '@/components/learner-course'
import { InstructorDashboard } from '@/components/instructor-dashboard'
import { resetState } from '@/lib/store'

/**
 * Adaptive Learning System Prototype
 * 
 * A working demonstration of real-time adaptive learning inspired by NPTEL/MOOC platforms.
 * 
 * Features:
 * 1. Learner Interaction Module - Video player + Quiz with event tracking
 * 2. Speed-Based Adaptation - Adjusts content based on response times
 * 3. Micro-Pattern Detection - Identifies hesitation and guessing behaviors
 * 4. Temporal Mastery Tracking - Maintains mastery scores with decay
 * 5. Instructor Analytics Dashboard - Real-time visualization
 * 
 * Demo Flow:
 * 1. User watches video and pauses frequently
 * 2. User answers quiz slowly and retries
 * 3. System detects hesitation
 * 4. System adapts content immediately
 * 5. Instructor dashboard updates in real time
 */

export default function AdaptiveLearningPage() {
  const [activeView, setActiveView] = useState<'learner' | 'instructor'>('learner')

  const handleReset = () => {
    resetState()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-bold text-lg">Adaptive Learning System</h1>
                <p className="text-xs text-muted-foreground">NPTEL-Inspired Prototype</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Info Dialog */}
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Info className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>About This Prototype</DialogTitle>
                    <DialogDescription>
                      Real-time Adaptive Learning System Demonstration
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 text-sm">
                    <div>
                      <h4 className="font-semibold mb-2">Core Features</h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Speed-based adaptation: Condensed vs detailed explanations</li>
                        <li>Micro-pattern detection: Identifies hesitation and guessing</li>
                        <li>Temporal mastery tracking: Scores decay over time</li>
                        <li>Real-time interventions: Hints, examples, encouragement</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Demo Flow</h4>
                      <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                        <li>Watch the video (try pausing frequently)</li>
                        <li>Answer quiz questions (try answering slowly or retrying)</li>
                        <li>Observe the system detect your behavior patterns</li>
                        <li>See content adapt based on your speed profile</li>
                        <li>Check the instructor dashboard for analytics</li>
                      </ol>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Technical Implementation</h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Speed profiles: z-score normalization of response times</li>
                        <li>Pattern detection: Rule-based (DBSCAN-ready architecture)</li>
                        <li>Mastery decay: Exponential decay model</li>
                        <li>Event-driven state management for real-time updates</li>
                      </ul>
                    </div>
                    <div className="pt-2 border-t">
                      <h4 className="font-semibold mb-2">Future Extensions (Stubs)</h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        <li>Reinforcement learning for content sequencing</li>
                        <li>LSTM-based sequence modeling for predictions</li>
                        <li>Multimodal fusion (video, quiz, mouse signals)</li>
                      </ul>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Reset Button */}
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <Tabs
          value={activeView}
          onValueChange={(v) => setActiveView(v as 'learner' | 'instructor')}
          className="space-y-6"
        >
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="learner" className="gap-2">
              <GraduationCap className="w-4 h-4" />
              Learner View
            </TabsTrigger>
            <TabsTrigger value="instructor" className="gap-2">
              <BarChart3 className="w-4 h-4" />
              Instructor View
            </TabsTrigger>
          </TabsList>

          <TabsContent value="learner">
            <LearnerCourse />
          </TabsContent>

          <TabsContent value="instructor">
            <InstructorDashboard />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-4">
          <p className="text-center text-sm text-muted-foreground">
            Adaptive Learning System Prototype - Demonstrates real-time personalization, micro-pattern detection, and mastery decay
          </p>
        </div>
      </footer>
    </div>
  )
}
