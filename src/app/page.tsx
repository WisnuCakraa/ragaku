'use client'

import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useReveal } from '@/hooks/useReveal'
import { FileInput, ChartColumn, Book, Library } from 'lucide-react'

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

function XpBar({ label, pct, colorClass }: { label: string; pct: number; colorClass: string }) {
  const { ref, visible } = useReveal(0.3)
  return (
    <div ref={ref} className="space-y-1.5">
      <div className="flex justify-between text-xs font-semibold text-text-secondary">
        <span>{label}</span><span>{pct}%</span>
      </div>
      <div className="w-full h-3 rounded-full overflow-hidden bg-bg-elevated border border-border-subtle">
        <div className={`h-full rounded-full ${colorClass}`} style={{
          width: visible ? `${pct}%` : '0%',
          transition: 'width 1.1s cubic-bezier(0.5,0.8,0.2,1)',
        }} />
      </div>
    </div>
  )
}

export default function LandingPage() {
  return (
    <div className="flex flex-col bg-bg-base transition-colors duration-300 pt-20">

      {/* Hero Section */}
      <section className="relative overflow-hidden organic-gradient-primary">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28 flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          <div className="flex-1 flex flex-col items-start gap-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-bold uppercase tracking-widest bg-green-ghost text-green-pressed rounded-full shadow-sm border border-green-ghost">
              <Image
                src="/ragaku-logo.svg"
                alt="Ragaku Icon"
                width={14}
                height={14}
                className="w-3.5 h-3.5 object-contain"
              />
              Welcome to The Guided Sanctuary
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[4rem] font-extrabold leading-tight tracking-tight text-text-primary">
              Your PDF<br />Intelligence,{' '}
              <span className="bg-linear-to-br from-green-primary to-green-soft bg-clip-text text-transparent">
                Exclusively Refined.
              </span>
            </h1>

            <p className="text-base lg:text-lg leading-relaxed max-w-lg font-medium text-text-secondary">
              Experience a specialized learning ecosystem built for your PDF documents.
              ragaku combines advanced Retrieval-Augmented Generation with an editorial
              aesthetic designed for deep focus and effortless PDF mastery.
            </p>

            <div className="flex flex-wrap gap-4 mt-4">
              <Link href="/dashboard">
                <button className="px-8 py-3.5 font-bold text-sm bg-linear-to-br from-green-primary to-green-pressed text-bg-base rounded-full shadow-[0_8px_28px_-4px_rgba(30,158,82,0.38)] hover:scale-105 hover:shadow-xl transition-all duration-300">
                  Start Now
                </button>
              </Link>
              <Link href="/login">
                <button className="px-8 py-3.5 font-bold text-sm bg-bg-base text-green-primary rounded-full shadow-md hover:scale-105 transition-all duration-300 border border-border-brand">
                  Login
                </button>
              </Link>
            </div>
          </div>

          <div className="flex-1 flex justify-center lg:justify-end">
            <div className="relative glass-card rounded-[2.5rem] p-8 max-w-[440px] w-full">
              <Image
                src="/ragaku_hero.png"
                alt="ragaku hero illustration"
                width={400}
                height={320}
                className="relative z-10 w-full h-auto object-contain hover:scale-105 transition-transform duration-500"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-bg-subtle border-y border-border-subtle">
        <div className="max-w-7xl mx-auto">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="text-3xl lg:text-4xl font-extrabold mb-4 tracking-tight text-text-primary">
                The Intelligent PDF Playground
              </h2>
              <p className="text-base lg:text-lg text-text-secondary max-w-2xl mx-auto">
                Master any subject using our specialized PDF AI tools designed to make
                document analysis feel like play.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1: RAG PDF Chat */}
            <Reveal delay={0} className="md:col-span-2">
              <div className="h-full glass-card rounded-4xl p-8 flex flex-col sm:flex-row gap-8 items-center transition-transform hover:-translate-y-1 duration-300">
                <div className="w-48 h-48 rounded-2xl bg-linear-to-br from-bg-subtle to-bg-bg-base p-4 shadow-inner shrink-0 relative overflow-hidden border border-border-subtle">
                  <Image
                    src="/ragaku_rag.png"
                    alt="RAG PDF Chat illustration"
                    width={200}
                    height={220}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="flex flex-col justify-center gap-3">
                  <h3 className="text-xl font-bold text-text-primary">
                    Interactive RAG PDF Chat
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    Upload your PDF collection and talk directly to your data. Our AI doesn&apos;t
                    just guess—it retrieves precise information exclusively from your own PDF
                    files to provide verified, contextual answers.
                  </p>
                </div>
              </div>
            </Reveal>

            {/* Feature 2: PDF Quizzes */}
            <Reveal delay={100} className="md:col-span-1">
              <div className="h-full rounded-4xl p-8 flex flex-col bg-bg-bg-base shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 duration-300 border border-border-subtle">
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-bg-tint text-green-primary border border-border-subtle grid place-items-center text-2xl shadow-sm">
                    <FileInput size={20} />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-text-primary">
                  Dynamic PDF Quizzes
                </h3>
                <p className="text-sm leading-relaxed mb-6 flex-1 text-text-secondary">
                  Transform any PDF study guide into a gamified challenge. Test your knowledge
                  with adaptive difficulty that scales with your reading progress.
                </p>
              </div>
            </Reveal>

            {/* Feature 3: Progress Insights */}
            <Reveal delay={200} className="md:col-span-1">
              <div className="h-full rounded-4xl p-8 flex flex-col bg-bg-bg-base shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 duration-300 border border-border-subtle">
                <div className="mb-6">
                  <div className="w-12 h-12 rounded-2xl bg-bg-brand-soft border border-border-subtle text-green-primary grid place-items-center text-2xl shadow-sm">
                    <ChartColumn size={20} />
                  </div>
                </div>
                <h3 className="text-xl font-bold mb-3 text-text-primary">
                  PDF Progress Insights
                </h3>
                <p className="text-sm leading-relaxed mb-6 flex-1 text-text-secondary">
                  Track your mastery across your PDF collection with beautiful, data-rich
                  visualizations that show which pages and topics you&apos;ve conquered.
                </p>
                <div className="space-y-2 mt-auto">
                  <div className="w-full h-2 rounded-full overflow-hidden bg-bg-elevated border border-border-subtle">
                    <div className="w-[68%] h-full rounded-full bg-linear-to-r from-green-primary to-green-soft" />
                  </div>
                  <div className="flex justify-between text-xs font-semibold text-text-secondary">
                    <span>2,340 XP</span><span>🔥 12 streak</span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* Feature 4: Unified Library */}
            <Reveal delay={300} className="md:col-span-2">
              <div className="h-full glass-card rounded-4xl p-8 flex flex-col sm:flex-row items-center gap-8 transition-transform hover:-translate-y-1 duration-300">
                <div className="w-16 h-16 rounded-2xl  bg-bg-brand-soft border border-border-subtle text-green-primary grid place-items-center text-3xl shrink-0">
                  <Library size={20} />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="text-xl font-bold mb-2 text-text-primary">
                    Unified PDF Knowledge Library
                  </h3>
                  <p className="text-sm leading-relaxed text-text-secondary">
                    All your PDF files indexed and ready for your AI tutor to analyze. Automatically support
                    the PDF forest for top-rated educational purposes.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 shrink-0">
                  {[0, 1, 2, 3].map(i => (
                    <div key={i} className={`w-10 h-10 rounded-xl flex items-center justify-center ${i % 2 === 0 ? 'bg-bg-tint border border-border-subtle text-green' : 'bg-bg-brand-soft border border-border-subtle'}`}>
                      <Book size={20} />
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Gamification Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-bg-base border-b border-border-subtle">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <Reveal>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest mb-4 text-green-primary">
                Gamification
              </p>
              <h2 className="text-4xl lg:text-5xl font-extrabold mb-6 tracking-tight text-text-primary">
                Level up your XP,<br />level up your skills.
              </h2>
              <p className="text-base lg:text-lg leading-relaxed mb-8 text-text-secondary">
                Every correct answer boosts your XP. The Bronze → Silver → Gold
                leveling system encourages you to keep learning and master more challenging material.
              </p>
              <div className="flex gap-3 flex-wrap">
                {['Bronze', 'Silver', 'Gold'].map((l, i) => {
                  const tiers = [
                    'bg-bronze-bg border-bronze-border text-bronze-text',
                    'bg-silver-bg border-silver-border text-silver-text',
                    'bg-gold-bg border-gold-border text-gold-text'
                  ];
                  return (
                    <span key={i} className={`px-5 py-2.5 text-sm font-bold rounded-full shadow-sm border ${tiers[i]}`}>
                      {l}
                    </span>
                  )
                })}
              </div>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="glass-card rounded-[2.5rem] p-8 sm:p-10 space-y-8">
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-base text-text-primary">Progress XP</span>
                <span className="px-4 py-1.5 text-xs font-bold rounded-full bg-green-ghost text-green-pressed border border-green-ghost">
                  Level 10
                </span>
              </div>
              <div className="space-y-6">
                <XpBar label="Beginner (Bronze)" pct={100} colorClass="bg-bronze-text" />
                <XpBar label="Intermediate (Silver)" pct={68} colorClass="bg-silver-text" />
                <XpBar label="Advanced (Gold)" pct={0} colorClass="bg-gold-text" />
              </div>
              <div className="pt-4 border-t border-border-subtle flex justify-between text-sm font-bold text-text-secondary">
                <span>2,340 XP earned</span><span>🔥 12-day streak</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-bg-subtle">
        <Reveal>
          <div className="max-w-5xl mx-auto text-center px-6 py-20 relative overflow-hidden rounded-[3rem] shadow-[0_40px_80px_-20px_rgba(30,158,82,0.40)] bg-linear-to-br from-green-primary to-green-soft">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_20%,rgba(255,255,255,0.18)_0%,transparent_60%)] pointer-events-none" />

            <h2 className="relative text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 tracking-tight text-bg-base">
              Ready to unlock your PDF<br />potential?
            </h2>
            <p className="relative text-lg font-medium text-bg-base/90 max-w-2xl mx-auto">
              Join professionals who have transformed their PDF
              learning habits with ragaku&apos;s intelligent playground.
            </p>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-border-subtle bg-bg-base">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-center items-center gap-6">
          <div className="flex items-center gap-3">
            <Image
              src="/ragaku-logo.svg"
              alt="Ragaku Logo"
              width={28}
              height={28}
              className="w-7 h-7 object-contain"
            />
            <span className="text-xl font-extrabold text-text-primary font-vietnam tracking-tight">RAGAKU</span>
          </div>
          <div className="text-sm font-medium text-text-secondary">
            © 2026 ragaku. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  )
}
