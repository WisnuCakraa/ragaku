'use client'

import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'

function useReveal(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setVisible(true) },
      { threshold }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [threshold])
  return { ref, visible }
}

function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode; delay?: number; className?: string
}) {
  const { ref, visible } = useReveal()
  return (
    <div
      ref={ref}
      className={className}
      style={{
        transitionDelay: `${delay}ms`,
        transition: 'opacity 0.65s cubic-bezier(0.5,0.8,0.2,1), transform 0.65s cubic-bezier(0.5,0.8,0.2,1)',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
      }}
    >
      {children}
    </div>
  )
}

function XpBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  const { ref, visible } = useReveal(0.3)
  return (
    <div ref={ref} className="space-y-1.5">
      <div className="flex justify-between text-xs font-semibold"
        style={{ color: 'var(--color-on-surface-variant)' }}>
        <span>{label}</span><span>{pct}%</span>
      </div>
      <div className="w-full rounded-full overflow-hidden"
        style={{ height: 12, background: 'var(--color-surface-container-highest)' }}>
        <div style={{
          height: '100%', borderRadius: 999,
          background: color,
          width: visible ? `${pct}%` : '0%',
          transition: 'width 1.1s cubic-bezier(0.5,0.8,0.2,1)',
        }} />
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="flex flex-col" style={{ background: 'var(--color-surface)' }}>
      <section className="relative overflow-hidden">
        {/* blobs */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-[480px] h-[480px] rounded-full blur-3xl opacity-35"
            style={{ background: 'radial-gradient(circle, var(--color-primary-container) 0%, transparent 70%)' }} />
          <div className="absolute bottom-0 right-0 w-[320px] h-[320px] rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, var(--color-tertiary-container) 0%, transparent 70%)' }} />
        </div>

        <div className="relative z-10 mx-auto max-w-6xl px-6 lg:px-8 py-20 lg:py-28 
                        flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="flex-1 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-bold uppercase tracking-widest"
              style={{
                background: 'var(--color-primary-container)',
                color: 'var(--color-on-primary-container)',
                borderRadius: 999,
              }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'var(--color-primary)' }} />
              Welcome to The Guided Sanctuary
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight"
              style={{ color: 'var(--color-on-surface)', letterSpacing: '-0.02em' }}>
              Your PDF<br />Intelligence,{' '}
              <span style={{
                backgroundImage: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-fixed-dim) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Exclusively&nbsp;Refined.
              </span>
            </h1>
            <p className="text-base lg:text-lg leading-relaxed max-w-lg font-medium"
              style={{ color: 'var(--color-on-surface-variant)' }}>
              Experience a specialized learning ecosystem built for your PDF documents.
              ragaku combines advanced Retrieval-Augmented Generation with an editorial
              aesthetic designed for deep focus and effortless PDF mastery.
            </p>
            <div className="flex flex-wrap gap-3 mt-2">
              <Link href="/dashboard">
                <button className="px-7 py-3.5 font-bold text-sm transition-all duration-300 hover:scale-105 hover:shadow-xl"
                  style={{
                    background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-fixed-dim) 100%)',
                    color: 'var(--color-on-primary)',
                    borderRadius: 999,
                    boxShadow: '0 8px 28px -4px rgba(0,106,52,0.38)',
                  }}>
                  Start Now
                </button>
              </Link>
              <Link href="/login">
                <button className="px-7 py-3.5 font-bold text-sm transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'var(--color-surface-container-lowest)',
                    color: 'var(--color-primary)',
                    borderRadius: 999,
                    boxShadow: '0 2px 12px rgba(0,106,52,0.10)',
                  }}>
                  Login
                </button>
              </Link>
            </div>
          </div>
          <div className="flex-1 flex justify-center lg:justify-end">
            <div className="relative"
              style={{
                background: 'var(--color-surface-container-lowest)',
                borderRadius: '2.5rem',
                boxShadow: '0 40px 80px -20px rgba(39,49,46,0.10)',
                padding: '2rem',
                maxWidth: 440,
                width: '100%',
              }}>
              <div className="absolute inset-0 pointer-events-none rounded-[2.5rem]"
                style={{ background: 'radial-gradient(ellipse at 60% 10%, rgba(134,254,167,0.25) 0%, transparent 60%)' }} />
              <Image
                src="/ragaku_hero.png"
                alt="ragaku hero illustration"
                width={400}
                height={320}
                className="relative z-10 w-full h-auto object-contain"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 px-6 lg:px-8"
        style={{ background: 'var(--color-surface-container-low)' }}>
        <div className="max-w-6xl mx-auto">
          <Reveal>
            <div className="text-center mb-14">
              <h2 className="text-3xl lg:text-4xl font-extrabold mb-3"
                style={{ color: 'var(--color-on-surface)', letterSpacing: '-0.02em' }}>
                The Intelligent PDF Playground
              </h2>
              <p className="text-base" style={{ color: 'var(--color-on-surface-variant)' }}>
                Master any subject using our specialized PDF AI tools designed to make
                document analysis feel like play.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <Reveal delay={0} className="md:col-span-2">
              <div className="h-full flex flex-row gap-6 p-8"
                style={{
                  background: 'var(--color-surface-container-lowest)',
                  borderRadius: '2rem',
                  boxShadow: '0 24px 60px -12px rgba(39,49,46,0.08)',
                }}>
                <div className="relative shrink-0 overflow-hidden self-stretch"
                  style={{ borderRadius: '1.5rem', background: 'var(--color-surface-container-low)', width: 200, minWidth: 160 }}>
                  <Image
                    src="/ragaku_rag.png"
                    alt="RAG PDF Chat illustration"
                    width={200}
                    height={220}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center gap-3">
                  <h3 className="text-xl font-bold" style={{ color: 'var(--color-on-surface)' }}>
                    Interactive RAG PDF Chat
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                    Upload your PDF collection and talk directly to your data. Our AI doesn&apos;t
                    just guess—it retrieves precise information exclusively from your own PDF
                    files to provide verified, contextual answers.
                  </p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={80} className="md:col-span-1">
              <div className="h-full flex flex-col p-8"
                style={{
                  background: 'linear-gradient(145deg, var(--color-tertiary-container) 0%, #e8d5f5 100%)',
                  borderRadius: '2rem',
                }}>
                <div className="mb-5">
                  <div className="w-11 h-11 grid place-items-center text-xl"
                    style={{
                      background: 'rgba(255,255,255,0.70)',
                      backdropFilter: 'blur(8px)',
                      borderRadius: '0.875rem',
                    }}>🎯</div>
                </div>
                <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--color-on-surface)' }}>
                  Dynamic PDF-Based Quizzes
                </h3>
                <p className="text-sm leading-relaxed mb-6 flex-1"
                  style={{ color: 'var(--color-on-surface-variant)' }}>
                  Transform any PDF study guide into a gamified challenge. Test your knowledge
                  with adaptive difficulty that scales with your reading progress.
                </p>
                <Link href="/dashboard">
                  <button className="text-sm font-semibold px-5 py-2.5 transition-all hover:scale-105"
                    style={{
                      background: 'var(--color-surface-container-lowest)',
                      color: 'var(--color-on-surface)',
                      borderRadius: 999,
                    }}>
                    Try PDF Quiz
                  </button>
                </Link>
              </div>
            </Reveal>
            <Reveal delay={160} className="md:col-span-1">
              <div className="h-full flex flex-col p-8"
                style={{
                  background: 'linear-gradient(145deg, #c5d8f5 0%, var(--color-tertiary-container) 100%)',
                  borderRadius: '2rem',
                }}>
                <div className="mb-5">
                  <div className="w-11 h-11 grid place-items-center text-xl"
                    style={{
                      background: 'rgba(255,255,255,0.70)',
                      backdropFilter: 'blur(8px)',
                      borderRadius: '0.875rem',
                    }}>📊</div>
                </div>
                <h3 className="text-xl font-bold mb-3" style={{ color: 'var(--color-on-surface)' }}>
                  PDF Progress Insights
                </h3>
                <p className="text-sm leading-relaxed mb-6 flex-1"
                  style={{ color: 'var(--color-on-surface-variant)' }}>
                  Track your mastery across your PDF collection with beautiful, data-rich
                  visualizations that show which pages and topics you&apos;ve conquered.
                </p>
                {/* mini xp bar preview */}
                <div className="space-y-2">
                  <div className="w-full rounded-full overflow-hidden"
                    style={{ height: 8, background: 'rgba(255,255,255,0.50)' }}>
                    <div style={{
                      width: '68%', height: '100%', borderRadius: 999,
                      background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-primary-fixed-dim) 100%)',
                    }} />
                  </div>
                  <div className="flex justify-between text-xs font-semibold"
                    style={{ color: 'var(--color-on-surface-variant)' }}>
                    <span>2,340 XP</span><span>🔥 12 streak</span>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={240} className="md:col-span-2">
              <div className="h-full flex flex-row items-center gap-6 p-8"
                style={{
                  background: 'var(--color-surface-container)',
                  borderRadius: '2rem',
                }}>
                <div className="grid place-items-center text-2xl shrink-0"
                  style={{
                    background: 'var(--color-surface-container-lowest)',
                    borderRadius: '1rem',
                    width: 48, height: 48, minWidth: 48,
                  }}>📚</div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold mb-1" style={{ color: 'var(--color-on-surface)' }}>
                    Unified PDF Knowledge Library
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-on-surface-variant)' }}>
                    All your PDF files indexed and ready for your AI tutor to analyze. Automatically support
                    the PDF forest for top-rated educational purposes.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 shrink-0">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i}
                      style={{
                        width: 36, height: 36,
                        background: i % 2 === 0
                          ? 'var(--color-primary-container)'
                          : 'var(--color-tertiary-container)',
                        borderRadius: '0.75rem',
                      }} />
                  ))}
                </div>
              </div>
            </Reveal>

          </div>

        </div>
      </section>
      <section className="py-24 px-6 lg:px-8"
        style={{ background: 'var(--color-surface-container)' }}>
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-14 items-center">

          <Reveal>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest mb-3"
                style={{ color: 'var(--color-tertiary)' }}>Gamification</p>
              <h2 className="text-4xl font-extrabold mb-5"
                style={{ color: 'var(--color-on-surface)', letterSpacing: '-0.02em' }}>
                Level up your XP,<br />level up your skills.
              </h2>
              <p className="text-base leading-relaxed mb-8"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                Every correct answer boosts your XP. The Bronze → Silver → Gold
                leveling system encourages you to keep learning and master more challenging material.
              </p>
              <div className="flex gap-3 flex-wrap">
                {['🥉 Bronze', '🥈 Silver', '🥇 Gold'].map((l, i) => (
                  <span key={i} className="px-4 py-2 text-xs font-bold"
                    style={{
                      borderRadius: 999,
                      background: 'var(--color-surface-container-lowest)',
                      color: 'var(--color-on-surface)',
                    }}>{l}</span>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="p-8 space-y-6"
              style={{
                background: 'var(--color-surface-container-lowest)',
                borderRadius: '2rem',
                boxShadow: '0 40px 80px -20px rgba(39,49,46,0.08)',
              }}>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-sm" style={{ color: 'var(--color-on-surface)' }}>Progress XP</span>
                <span className="px-3 py-1 text-xs font-bold"
                  style={{
                    background: 'var(--color-primary-container)',
                    color: 'var(--color-on-primary-container)',
                    borderRadius: 999,
                  }}>✦ Level 3</span>
              </div>
              <XpBar label="Beginner (Bronze)" pct={100} color="var(--color-primary-fixed)" />
              <XpBar label="Intermediate (Silver)" pct={68} color="var(--color-tertiary-fixed)" />
              <XpBar label="Advanced (Gold)" pct={34}
                color="linear-gradient(90deg, var(--color-secondary) 0%, var(--color-primary) 100%)" />
              <div className="pt-2 flex justify-between text-xs font-semibold"
                style={{ color: 'var(--color-on-surface-variant)' }}>
                <span>2,340 XP earned</span><span>🔥 12-day streak</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="py-24 px-6 lg:px-8" style={{ background: 'var(--color-surface-container-low)' }}>
        <Reveal>
          <div className="max-w-4xl mx-auto text-center px-8 py-16 relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-fixed-dim) 100%)',
              borderRadius: '3rem',
              boxShadow: '0 40px 80px -20px rgba(0,106,52,0.40)',
            }}>
            <div className="absolute inset-0 rounded-[3rem] pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at 70% 20%, rgba(255,255,255,0.18) 0%, transparent 60%)' }} />

            <h2 className="relative text-4xl sm:text-5xl font-extrabold mb-4 leading-tight"
              style={{ color: '#fff', letterSpacing: '-0.02em' }}>
              Ready to unlock your PDF<br />potential?
            </h2>
            <p className="relative text-base mb-10 font-medium" style={{ color: 'rgba(255,255,255,0.82)' }}>
              Join 59,030+ students and professionals who have transformed their PDF
              learning habits with ragaku&apos;s intelligent playground.
            </p>
            <div className="relative flex flex-wrap gap-4 justify-center">
              <Link href="/dashboard">
                <button className="px-8 py-4 font-bold text-sm transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'var(--color-surface-container-lowest)',
                    color: 'var(--color-primary)',
                    borderRadius: 999,
                  }}>
                  Upload Your First PDF
                </button>
              </Link>
              <Link href="/dashboard">
                <button className="px-8 py-4 font-bold text-sm transition-all duration-300 hover:scale-105"
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(20px)',
                    color: '#fff',
                    borderRadius: 999,
                    border: '1.5px solid rgba(255,255,255,0.30)',
                  }}>
                  View Demo Session
                </button>
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
      <footer className="py-16 px-6 lg:px-8" style={{ background: 'var(--color-surface-container-low)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div>
              <div className="text-lg font-extrabold mb-3" style={{ color: 'var(--color-on-surface)' }}>RAGAKU</div>
              <div className="flex gap-3 mt-4">
                <span className="text-base cursor-pointer hover:scale-110 transition-transform">𝕏</span>
                <span className="text-base cursor-pointer hover:scale-110 transition-transform">in</span>
              </div>
            </div>
          </div>

          <div className="pt-6 text-center text-xs"
            style={{
              borderTop: '1px solid rgba(39,49,46,0.08)',
              color: 'var(--color-on-surface-variant)',
            }}>
            © 2024 ragaku. All rights reserved.
          </div>
        </div>
      </footer>

    </div>
  )
}
