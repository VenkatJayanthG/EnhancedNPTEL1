'use client'

import { useRef, useState, useEffect } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { logEvent } from '@/lib/store'

interface VideoPlayerProps {
  title: string
  onWatchProgress?: (progress: number) => void
}

export function VideoPlayer({ title, onWatchProgress }: VideoPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration] = useState(180) // 3 minute mock video
  const [currentTime, setCurrentTime] = useState(0)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const lastPlayTime = useRef<number>(0)

  useEffect(() => {
    if (isPlaying) {
      lastPlayTime.current = Date.now()
      intervalRef.current = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = Math.min(prev + 1, duration)
          const newProgress = (newTime / duration) * 100
          setProgress(newProgress)
          onWatchProgress?.(newProgress)
          
          if (newTime >= duration) {
            setIsPlaying(false)
            if (intervalRef.current) clearInterval(intervalRef.current)
          }
          
          return newTime
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        // Log watch time when paused
        if (lastPlayTime.current > 0) {
          const watchTime = (Date.now() - lastPlayTime.current) / 1000
          logEvent('video_play', { watchTime, currentTime })
        }
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isPlaying, duration, onWatchProgress, currentTime])

  const handlePlayPause = () => {
    if (isPlaying) {
      logEvent('video_pause', { currentTime, progress })
    } else {
      lastPlayTime.current = Date.now()
    }
    setIsPlaying(!isPlaying)
  }

  const handleSeek = (value: number[]) => {
    const newTime = Math.floor((value[0] / 100) * duration)
    logEvent('video_seek', { from: currentTime, to: newTime })
    setCurrentTime(newTime)
    setProgress(value[0])
    onWatchProgress?.(value[0])
  }

  const handleRestart = () => {
    logEvent('video_seek', { from: currentTime, to: 0 })
    setCurrentTime(0)
    setProgress(0)
    setIsPlaying(false)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="w-full rounded-lg overflow-hidden bg-foreground/5 border border-border">
      {/* Video Display Area */}
      <div className="relative aspect-video bg-foreground/10 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 text-muted-foreground/30">
            <Play className="w-20 h-20 mx-auto" />
          </div>
          <h3 className="text-xl font-medium text-foreground">{title}</h3>
          <p className="text-muted-foreground mt-2">
            {isPlaying ? 'Playing...' : 'Paused'}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Mock video player for demonstration
          </p>
        </div>
        
        {/* Play overlay button */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handlePlayPause}
            className="absolute inset-0 flex items-center justify-center bg-foreground/5 hover:bg-foreground/10 transition-colors cursor-pointer"
          >
            <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center">
              <Play className="w-8 h-8 text-primary-foreground ml-1" />
            </div>
          </button>
        )}
      </div>

      {/* Controls */}
      <div className="p-4 bg-card">
        {/* Progress bar */}
        <div className="mb-4">
          <Slider
            value={[progress]}
            onValueChange={handleSeek}
            max={100}
            step={0.1}
            className="cursor-pointer"
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Control buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePlayPause}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRestart}
            >
              <RotateCcw className="w-4 h-4" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? (
                <VolumeX className="w-5 h-5" />
              ) : (
                <Volume2 className="w-5 h-5" />
              )}
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
          >
            <Maximize className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
