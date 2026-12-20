'use client'

import { useEffect, useId, useRef, useState, type PointerEvent } from 'react'
import { Maximize, Minimize, Pause, Play } from 'lucide-react'
import { SlidingTabsList } from '@/components/marketing/sliding-tabs'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsTrigger } from '@/components/ui/tabs'

const recordings = [
  {
    id: 'setup',
    title: 'Set up your chat',
    description: 'Upload a document, choose it for your visitor chat, then test a question.',
  },
  {
    id: 'visitor',
    title: 'Answer a visitor',
    description: 'A visitor opens the website widget, asks about hours, and gets an answer.',
  },
]

export function DemoRecordings() {
  const [selected, setSelected] = useState(recordings[0].id)
  const [playback, setPlayback] = useState<'auto' | 'play' | 'pause'>('auto')
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [nearViewport, setNearViewport] = useState(false)
  const [inView, setInView] = useState(false)
  const [documentVisible, setDocumentVisible] = useState(false)
  const [allowMotion, setAllowMotion] = useState(false)
  const [canFullscreen, setCanFullscreen] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [player, setPlayer] = useState<HTMLVideoElement | null>(null)
  const stage = useRef<HTMLDivElement>(null)
  const touchStart = useRef<{ id: number; x: number; y: number }>(null)
  const captionId = useId()
  const index = recordings.findIndex(({ id }) => id === selected)
  const recording = recordings[index]
  const canPlay = inView && documentVisible
  const shouldPlay = canPlay && (playback === 'play' || (playback === 'auto' && allowMotion))

  useEffect(() => {
    const element = stage.current
    if (!element) return
    const motion = window.matchMedia('(prefers-reduced-motion: no-preference)')
    const updateMotion = () => setAllowMotion(motion.matches)
    const updateVisibility = () => setDocumentVisible(!document.hidden)
    const updateFullscreen = () => setFullscreen(document.fullscreenElement === element)
    updateMotion()
    updateVisibility()
    setCanFullscreen(document.fullscreenEnabled === true)
    motion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateVisibility)
    document.addEventListener('fullscreenchange', updateFullscreen)
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= .35), { threshold: .35 })
    observer.observe(element)
    const posterObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setNearViewport(true)
      posterObserver.disconnect()
    }, { rootMargin: '480px' })
    posterObserver.observe(element)
    return () => {
      posterObserver.disconnect()
      observer.disconnect()
      motion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateVisibility)
      document.removeEventListener('fullscreenchange', updateFullscreen)
    }
  }, [])

  useEffect(() => {
    if (shouldPlay) void player?.play().catch(() => {})
    else player?.pause()
  }, [shouldPlay, player])

  function select(id: string) {
    if (id === selected) return
    player?.pause()
    setPlaying(false)
    setProgress(0)
    setSelected(id)
    if (!allowMotion && playback === 'play') setPlayback('auto')
  }

  function move(offset: number) {
    select(recordings[(index + offset + recordings.length) % recordings.length].id)
  }

  function togglePlayback() {
    if (!player) return
    if (playing) {
      player.pause()
      setPlayback('pause')
    } else {
      if (player.ended) player.currentTime = 0
      setPlayback('play')
      if (canPlay) void player.play().catch(() => {})
    }
  }

  function toggleFullscreen() {
    const action = fullscreen ? document.exitFullscreen() : stage.current?.requestFullscreen()
    void action?.catch(() => {})
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch' || !event.isPrimary ||
      (event.target instanceof Element && event.target.closest('button, a'))) return
    touchStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = touchStart.current
    if (!start || start.id !== event.pointerId) return
    touchStart.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.25) move(dx < 0 ? 1 : -1)
  }

  return <Tabs value={selected} onValueChange={select} className="folio-recordings">
    <div className="folio-recording-stage" ref={stage} onPointerDown={startSwipe} onPointerUp={endSwipe}
      onPointerCancel={() => { touchStart.current = null }}>
      {recordings.map(({ id, title }) => <TabsContent key={id} value={id} className="folio-recording-panel">
        <video ref={id === selected ? setPlayer : undefined} muted playsInline width={1200} height={800} preload="none"
          poster={`/demos/${id}${nearViewport ? '' : '-preview'}.webp`} aria-label={title} aria-describedby={captionId}
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
          onTimeUpdate={event => {
            const { currentTime, duration } = event.currentTarget
            if (Number.isFinite(duration) && duration > 0) setProgress(Math.min(1, currentTime / duration))
          }}
          onEnded={() => {
            setPlaying(false)
            if (allowMotion && shouldPlay) move(1)
            else setPlayback('pause')
          }}>
          <source src={'/demos/' + id + '.mp4'} type="video/mp4" />
          <a href={'/demos/' + id + '.mp4'}>Open the {title.toLowerCase()} demo video</a>
        </video>
      </TabsContent>)}
      <div className="folio-recording-overlay">
        <SlidingTabsList aria-label="Choose a demo recording" className="folio-recording-tabs">
          {recordings.map(({ id, title }) => <TabsTrigger key={id} value={id} title={title} className="folio-recording-tab">
            <span>{title}</span>
            <span className="folio-recording-progress" aria-hidden="true">
              {id === selected && <span style={{ transform: 'scaleX(' + progress + ')' }} />}
            </span>
          </TabsTrigger>)}
        </SlidingTabsList>
        <div className="folio-recording-actions">
          <Button type="button" size="icon" variant="ghost" onClick={togglePlayback} aria-label={playing ? 'Pause demo' : 'Play demo'}>
            {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
          </Button>
          {canFullscreen && <Button type="button" size="icon" variant="ghost" onClick={toggleFullscreen}
            aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}>
            {fullscreen ? <Minimize aria-hidden="true" /> : <Maximize aria-hidden="true" />}
          </Button>}
        </div>
      </div>
    </div>
    <p key={recording.id} id={captionId} className="folio-recording-caption">
      <strong>{recording.title}</strong>
      <span>{recording.description}</span>
    </p>
  </Tabs>
}
