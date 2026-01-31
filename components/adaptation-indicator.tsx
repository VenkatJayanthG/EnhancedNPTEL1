'use client'

import { useSyncExternalStore } from 'react'
import { Zap, Brain, AlertTriangle, Eye } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  getSpeedProfile,
  getCurrentPattern,
  getInterventions,
  subscribe,
  getState,
  type SpeedProfile,
  type BehaviorPattern,
} from '@/lib/store'

/**
 * Adaptation Indicator Component
 * 
 * Displays the current adaptive learning state including:
 * - Speed profile classification
 * - Behavior pattern detection
 * - Recent interventions
 * 
 * This component makes the adaptation VISIBLE in the UI
 * as required by the specification.
 */

export function AdaptationIndicator() {
  // Subscribe to store changes
  useSyncExternalStore(
    subscribe,
    () => getState(),
    () => getState()
  )

  const speedProfile = getSpeedProfile()
  const behaviorPattern = getCurrentPattern()
  const interventions = getInterventions()
  const recentInterventions = interventions.slice(-3)

  const getSpeedIcon = (profile: SpeedProfile) => {
    switch (profile) {
      case 'fast': return <Zap className="w-4 h-4" />
      case 'slow': return <Brain className="w-4 h-4" />
      default: return <Eye className="w-4 h-4" />
    }
  }

  const getSpeedDescription = (profile: SpeedProfile) => {
    switch (profile) {
      case 'fast': return 'Showing condensed explanations'
      case 'slow': return 'Showing detailed explanations with examples'
      default: return 'Showing standard explanations'
    }
  }

  const getSpeedColor = (profile: SpeedProfile) => {
    switch (profile) {
      case 'fast': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
      case 'slow': return 'bg-amber-500/10 text-amber-600 border-amber-500/30'
      default: return 'bg-sky-500/10 text-sky-600 border-sky-500/30'
    }
  }

  const getPatternColor = (pattern: BehaviorPattern) => {
    switch (pattern) {
      case 'fluent': return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/30'
      case 'hesitant': return 'bg-amber-500/10 text-amber-600 border-amber-500/30'
      case 'guessing': return 'bg-rose-500/10 text-rose-600 border-rose-500/30'
    }
  }

  const getPatternDescription = (pattern: BehaviorPattern) => {
    switch (pattern) {
      case 'fluent': return 'Responding confidently'
      case 'hesitant': return 'Taking time to think carefully'
      case 'guessing': return 'May need more foundational content'
    }
  }

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Brain className="w-4 h-4 text-primary" />
          Adaptive Learning Status
        </CardTitle>
        <CardDescription className="text-xs">
          Content is adapting to your learning style
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Speed Profile */}
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Speed Profile</div>
          <Badge variant="outline" className={`${getSpeedColor(speedProfile)} gap-1`}>
            {getSpeedIcon(speedProfile)}
            {speedProfile.charAt(0).toUpperCase() + speedProfile.slice(1)}
          </Badge>
          <div className="text-xs text-muted-foreground">
            {getSpeedDescription(speedProfile)}
          </div>
        </div>

        {/* Behavior Pattern */}
        <div className="space-y-1">
          <div className="text-xs text-muted-foreground">Behavior Pattern</div>
          <Badge variant="outline" className={getPatternColor(behaviorPattern)}>
            {behaviorPattern.charAt(0).toUpperCase() + behaviorPattern.slice(1)}
          </Badge>
          <div className="text-xs text-muted-foreground">
            {getPatternDescription(behaviorPattern)}
          </div>
        </div>

        {/* Recent Interventions */}
        {recentInterventions.length > 0 && (
          <div className="space-y-1">
            <div className="text-xs text-muted-foreground flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              Recent Adaptations
            </div>
            <div className="space-y-1">
              {recentInterventions.map(intervention => (
                <div
                  key={intervention.id}
                  className="text-xs p-2 rounded bg-muted/50 text-muted-foreground"
                >
                  <span className="font-medium capitalize">
                    {intervention.type.replace('_', ' ')}
                  </span>
                  : {intervention.pattern} behavior detected
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
