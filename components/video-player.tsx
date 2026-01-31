'use client'

import { useRef, useState, useEffect } from 'react'
import { Play, Pause, Volume2, VolumeX, Maximize, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Slider } from '@/components/ui/slider'
import { logEvent } from '@/lib/store'

interface VideoPlayerProps {
  title: string;
  videoUrl: string;            // Add this
  onWatchProgress?: (progress: number) => void;
}


export function VideoPlayer({ title, videoUrl, onWatchProgress }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)

useEffect(() => {
  const video = videoRef.current
  if (!video) return

  const onLoadedMetadata = () => {
    setDuration(video.duration)
  }

  const onPlay = () => {
    setIsPlaying(true)
    logEvent('video_play', { currentTime: video.currentTime })
  }

  const onPause = () => {
    setIsPlaying(false)
    logEvent('video_pause', { currentTime: video.currentTime })
  }

  const onTimeUpdate = () => {
    const progress = (video.currentTime / video.duration) * 100
    setCurrentTime(video.currentTime)
    setProgress(progress)
    onWatchProgress?.(progress)
  }

  video.addEventListener('loadedmetadata', onLoadedMetadata)
  video.addEventListener('play', onPlay)
  video.addEventListener('pause', onPause)
  video.addEventListener('timeupdate', onTimeUpdate)

  return () => {
    video.removeEventListener('loadedmetadata', onLoadedMetadata)
    video.removeEventListener('play', onPlay)
    video.removeEventListener('pause', onPause)
    video.removeEventListener('timeupdate', onTimeUpdate)
  }
}, [])


  const handlePlayPause = () => {
  if (!videoRef.current) return

  if (videoRef.current.paused) {
    videoRef.current.play()
  } else {
    videoRef.current.pause()
  }
}


  const handleSeek = (value: number[]) => {
  if (!videoRef.current) return

  const newTime = Math.floor(
    (value[0] / 100) * videoRef.current.duration
  )

 
  videoRef.current.currentTime = newTime

  logEvent('video_seek', { from: currentTime, to: newTime })

  setCurrentTime(newTime)
  setProgress(value[0])
  onWatchProgress?.(value[0])
}


  const handleRestart = () => {
  if (!videoRef.current) return

  logEvent('video_seek', { from: currentTime, to: 0 })
  videoRef.current.currentTime = 0
  videoRef.current.pause()
}

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

 return (
  <div>  {/* <-- Single parent div wrapping everything */}

    {/* Video Display Area */}
    <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-foreground/5 border border-border">
      {/* Real Video */}
      <video
        ref={videoRef}          // keep your ref for tracking!
        src={videoUrl}        // path to your local video, e.g., "/videos/js-lesson-1.mp4"
        className="w-full aspect-video rounded-lg"
        preload="metadata"
      />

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