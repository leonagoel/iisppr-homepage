'use client'

import { useEffect, useRef, useState } from 'react'

const useCountUp = (target, duration = 2000) => {
  const [count, setCount] = useState(0)
  const startTimeRef = useRef(0)

  useEffect(() => {
    const animate = (timestamp) => {
      if (startTimeRef.current === 0) startTimeRef.current = timestamp
      const elapsed = timestamp - startTimeRef.current

      if (elapsed < duration) {
        const progress = elapsed / duration
        const easeOutQuad = 1 - Math.pow(1 - progress, 2)
        setCount(Math.floor(target * easeOutQuad))
        requestAnimationFrame(animate)
      } else {
        setCount(target)
      }
    }

    requestAnimationFrame(animate)
    return () => {
      startTimeRef.current = 0
    }
  }, [target, duration])

  return count
}

const AnimatedConstellationCanvas = () => {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    if (particlesRef.current.length === 0) {
      particlesRef.current = Array(50)
        .fill(0)
        .map(() => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.3,
          vy: (Math.random() - 0.5) * 0.3,
        }))
    }

    let animationFrameId
    const animate = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      const particles = particlesRef.current

      particles.forEach((particle) => {
        particle.x += particle.vx
        particle.y += particle.vy

        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0

        ctx.fillStyle = 'rgba(0, 255, 136, 0.6)'
        ctx.shadowColor = 'rgba(0, 255, 136, 0.8)'
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, 4, 0, Math.PI * 2)
        ctx.fill()
      })

      ctx.strokeStyle = 'rgba(0, 255, 136, 0.08)'
      ctx.lineWidth = 1
      ctx.shadowBlur = 0
      particles.forEach((particle, i) => {
        for (let j = i + 1; j < particles.length; j++) {
          const other = particles[j]
          const dx = other.x - particle.x
          const dy = other.y - particle.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 150) {
            ctx.beginPath()
            ctx.moveTo(particle.x, particle.y)
            ctx.lineTo(other.x, other.y)
            ctx.stroke()
          }
        }
      })

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none"
      style={{ opacity: 0.6 }}
    />
  )
}

const FloatingParticles = () => {
  const particlesRef = useRef([])

  if (particlesRef.current.length === 0) {
    particlesRef.current = Array(30)
      .fill(0)
      .map((_, i) => {
        const left = Math.random() * 100
        const delay = Math.random() * 5
        const duration = 15 + Math.random() * 10
        return (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              left: `${left}%`,
              bottom: '-10px',
              background: Math.random() > 0.5 ? '#00ff88' : '#00ffff',
              opacity: 0.4,
              boxShadow: `0 0 10px ${Math.random() > 0.5 ? '#00ff88' : '#00ffff'}`,
              animation: `float-up ${duration}s linear ${delay}s infinite`,
            }}
          />
        )
      })
  }

  return <>{particlesRef.current}</>
}

const ScanLines = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    {[0, 1, 2].map((i) => (
      <div
        key={i}
        className="absolute w-full h-1 bg-gradient-to-r from-transparent via-[#00ff88] to-transparent"
        style={{
          opacity: 0.2,
          animation: `scan-line 6s linear ${i * 2}s infinite`,
        }}
      />
    ))}
  </div>
)

const StatCard = ({ number, label }) => {
  const count = useCountUp(number)

  return (
    <div
      className="p-6 rounded-2xl border border-white/20 backdrop-blur-xl"
      style={{
        background: 'rgba(255, 255, 255, 0.05)',
        boxShadow: '0 8px 32px rgba(255, 255, 255, 0.05), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
      }}
    >
      <div className="text-4xl font-bold text-[#00ff88] mb-2">{count}+</div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  )
}

const ImagePanel = ({ panel }) => {
  return (
    <div className="relative w-full h-full overflow-hidden rounded-2xl">
      <img
        src={panel.imageUrl}
        alt={panel.altText}
        className="w-full h-full object-cover"
        loading="lazy"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'linear-gradient(to top, rgba(0, 0, 0, 0.85), transparent)' }}
      />
      <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
        <h3 className="text-xl font-bold mb-1">{panel.title}</h3>
        <p className="text-sm text-gray-300">{panel.subtitle}</p>
      </div>
    </div>
  )
}

const CrossfadePanel = ({ panels }) => {
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % panels.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [panels.length])

  return (
    <div className="relative w-full h-full">
      {panels.map((panel, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-1000"
          style={{ opacity: i === activeIndex ? 1 : 0 }}
        >
          <ImagePanel panel={panel} />
        </div>
      ))}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex gap-2">
        {panels.map((_, i) => (
          <button
            key={i}
            onClick={() => setActiveIndex(i)}
            className="w-2 h-2 rounded-full transition-all"
            style={{
              background: i === activeIndex ? '#00ff88' : 'rgba(0, 255, 136, 0.3)',
              boxShadow: i === activeIndex ? '0 0 10px #00ff88' : 'none',
            }}
          />
        ))}
      </div>
    </div>
  )
}

const BlinkingBadge = () => {
  return (
    <div
      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#00ff88]/50 mb-6"
      style={{
        background: 'rgba(0, 255, 136, 0.05)',
        boxShadow: '0 0 20px rgba(0, 255, 136, 0.2)',
      }}
    >
      <span
        className="w-2 h-2 rounded-full"
        style={{
          background: '#00ff88',
          boxShadow: '0 0 8px #00ff88',
          animation: 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        }}
      />
      <span className="text-sm font-semibold text-[#00ff88]">
        🟢 NOW ENROLLING · BATCH 2026
      </span>
    </div>
  )
}

export default function IISPPRHero() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  return (
    <div
      className="relative min-h-screen bg-black text-white overflow-hidden"
      style={{ fontFamily: 'sans-serif', paddingTop: 0, marginTop: 0 }}
    >
      <style>{`
        @keyframes float-up {
          0% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(-120vh) translateX(50px); opacity: 0; }
        }
        @keyframes scan-line {
          0% { top: -10px; }
          100% { top: 100%; }
        }
        @keyframes pulse-blob-1 {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.05; }
          50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.08; }
        }
        @keyframes pulse-blob-2 {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.04; }
          50% { transform: translate(-50%, -50%) scale(1.15); opacity: 0.06; }
        }
        @keyframes pulse-blob-3 {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.1; }
          50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.15; }
        }
      `}</style>

      <div className="absolute inset-0 bg-black" />

      <div className="absolute w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, #00ff88, transparent)', top: '-200px', left: '100px', filter: 'blur(80px)', animation: 'pulse-blob-1 6s ease-in-out infinite' }}
      />
      <div className="absolute w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, #00ffff, transparent)', bottom: '-150px', right: '50px', filter: 'blur(100px)', animation: 'pulse-blob-2 8s ease-in-out infinite' }}
      />
      <div className="absolute w-[400px] h-[400px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, #ffb700, transparent)', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', filter: 'blur(120px)', animation: 'pulse-blob-3 10s ease-in-out infinite' }}
      />

      <AnimatedConstellationCanvas />
      <FloatingParticles />
      <ScanLines />

      <div className="absolute inset-0 pointer-events-none"
        style={{ backgroundImage: `radial-gradient(2px 2px at 25px 25px, rgba(0, 255, 136, 0.08), rgba(0, 255, 136, 0.08))`, backgroundSize: '25px 25px' }}
      />
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at center, transparent 0%, rgba(0, 0, 0, 0.7) 100%)` }}
      />

      <div className="relative z-10 container mx-auto px-4" style={{ paddingTop: '24px', paddingBottom: '80px' }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-screen">

          <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1/2 h-3/4 pointer-events-none lg:block hidden"
            style={{ background: 'radial-gradient(ellipse 800px 600px at 20% 50%, rgba(0, 0, 0, 0.6), transparent)', zIndex: 5 }}
          />

          {/* Left Panel */}
          <div className="flex flex-col justify-center relative z-20">
            <BlinkingBadge />

            <h1 className="mb-8 leading-tight">
              <div className="text-7xl lg:text-8xl font-bold mb-2 text-white" style={{ textShadow: '0 0 40px rgba(0, 0, 0, 0.8)' }}>
                Shape Policy.
              </div>
              <div className="text-7xl lg:text-8xl font-bold mb-2" style={{ color: '#00ff88', textShadow: '0 0 30px rgba(0, 255, 136, 0.6)', letterSpacing: '-0.02em' }}>
                Drive Change.
              </div>
              <div className="text-7xl lg:text-8xl font-bold text-white" style={{ textShadow: '0 0 40px rgba(0, 0, 0, 0.8)' }}>
                Lead India.
              </div>
            </h1>

            <p className="text-lg text-gray-400 mb-8 max-w-2xl leading-relaxed">
              Join India's most rigorous fellowship for policy research and fieldwork. Transform data into decisions. Shape the future.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-12">
              <StatCard number={500} label="Fellows" />
              <StatCard number={48} label="Publications" />
              <StatCard number={12} label="States" />
            </div>

            <div className="flex gap-4 mb-12">
              <button
                className="px-8 py-4 rounded-lg font-bold text-black transition-all duration-300 hover:shadow-lg relative overflow-hidden group"
                style={{ background: '#00ff88', boxShadow: '0 0 20px rgba(0, 255, 136, 0.3)' }}
              >
                <span className="relative z-10">Apply for Fellowship →</span>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity" style={{ background: '#ffffff' }} />
              </button>
              <button
                className="px-8 py-4 rounded-lg font-bold border-2 border-[#00ff88]/50 text-[#00ff88] transition-all duration-300 hover:border-[#00ff88] hover:bg-[#00ff88]/10"
                style={{ background: 'transparent' }}
              >
                ▶ Watch Overview
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full border-2 border-black"
                    style={{
                      background: `linear-gradient(135deg, ${['#00ff88', '#00ffff', '#ff00ff', '#ffb700'][i - 1]}, transparent)`,
                      boxShadow: `0 0 15px ${['#00ff88', '#00ffff', '#ff00ff', '#ffb700'][i - 1]}80`,
                    }}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-400">Join 500+ Fellows transforming India</span>
            </div>
          </div>

          {/* Right Panel */}
          <div
            className="hidden lg:flex h-[600px] rounded-3xl border border-[#00ff88]/20 p-8 backdrop-blur-3xl"
            style={{
              background: 'linear-gradient(135deg, rgba(0, 255, 136, 0.08), rgba(0, 255, 255, 0.04))',
              boxShadow: '0 25px 50px rgba(0, 255, 136, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
            }}
          >
            <CrossfadePanel
              panels={[
                { id: 'fieldwork', title: 'Fieldwork', subtitle: 'Field Research · 12 States', imageUrl: 'https://plus.unsplash.com/premium_photo-1661761077411-d50cba031848?q=80&w=1170&auto=format&fit=crop', altText: 'Fieldwork' },
                { id: 'data', title: 'Data Analysis', subtitle: '48 Publications · 2019–2026', imageUrl: 'https://images.unsplash.com/photo-1532619675605-1ede6c2ed2b0?q=80&w=1170&auto=format&fit=crop', altText: 'Data Analysis' },
                { id: 'policy', title: 'Policy Impact', subtitle: 'Field Research · Ground Level', imageUrl: 'https://images.unsplash.com/photo-1588600878108-578307a3cc9d?q=80&w=1176&auto=format&fit=crop', altText: 'Policy Impact' },
                { id: 'research', title: 'Research', subtitle: 'Policy Network · 500+ Fellows', imageUrl: 'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?q=80&w=1172&auto=format&fit=crop', altText: 'Research' },
                { id: 'recognition', title: 'Recognition', subtitle: 'Gold Medal · Top Fellows', imageUrl: 'https://plus.unsplash.com/premium_photo-1661374880675-0c79f7b1dad5?q=80&w=1170&auto=format&fit=crop', altText: 'Recognition' },
              ]}
            />
          </div>

        </div>
      </div>
    </div>
  )
}