'use client'

import React from 'react'
import Image from 'next/image'
import { Flame, FileText, Target, TrendingUp, Sparkles, Trophy } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
} from 'recharts'
import { QuizLevel } from '@/types'

// Map levels to UI labels
const tierLabels: Record<string, string> = {
  beginner: 'Bronze',
  intermediate: 'Silver',
  advanced: 'Gold'
}

interface ProgressDashboardProps {
  stats: {
    totalDocs: number
    totalQuiz: number
    avgScore: number
    streak: number
  }
  chartData: { score: number; date: string }[]
  radarData: { subject: string; A: number; fullMark: number }[]
  currentLevel: QuizLevel
  currentXP: number
}

export function ProgressDashboard({
  stats,
  chartData,
  radarData,
  currentLevel,
  currentXP,
}: ProgressDashboardProps) {
  // Mock target calculation
  const targetXP = currentLevel === 'advanced' ? 3000 : currentLevel === 'intermediate' ? 1200 : 500
  const progressPercent = Math.min((currentXP / targetXP) * 100, 100)
  
  // UI text based on level
  let targetTier = 'Silver I'
  if (currentLevel === 'intermediate') targetTier = 'Gold I'
  if (currentLevel === 'advanced') targetTier = 'Max Level'

  const tierLabel = tierLabels[currentLevel] || 'Bronze'
  const currentTierFull = `${tierLabel} III` // Mocking subclass for UI

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-500">
      
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold text-text-primary font-vietnam tracking-tight mb-2">
            Progress Belajar Saya
          </h1>
          <p className="text-text-secondary text-base mb-8">
            Lacak perjalananmu menuju penguasaan ilmu.
          </p>

          <div className="bg-bg-surface p-6 rounded-3xl border border-border-subtle shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Current Tier</p>
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                    currentLevel === 'beginner' ? 'bg-bronze-bg text-bronze-text' : 
                    currentLevel === 'intermediate' ? 'bg-silver-bg text-silver-text' : 
                    'bg-gold-bg text-gold-text'
                  }`}>
                    <Trophy size={12} />
                  </div>
                  <span className="font-bold text-text-primary">{currentTierFull}</span>
                </div>
              </div>

              <div className="text-center flex-1">
                <span className="text-3xl font-black text-green-primary">{currentXP}</span>
                <span className="text-sm font-bold text-text-muted"> / {targetXP} XP</span>
              </div>

              <div className="text-right">
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Target</p>
                <div className="inline-flex items-center gap-1.5 bg-gold-bg text-gold-text px-3 py-1 rounded-full text-xs font-bold border border-gold-border">
                  <Trophy size={12} />
                  {targetTier}
                </div>
              </div>
            </div>

            <div className="w-full h-3 bg-border-subtle rounded-full overflow-hidden mb-2">
              <div 
                className="h-full bg-green-primary rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            
            <p className="text-xs text-text-secondary font-medium flex items-center gap-1">
              <Sparkles size={12} className="text-green-primary" />
              Hanya butuh {Math.max(targetXP - currentXP, 0)} XP lagi untuk naik ke {targetTier.split(' ')[0]}!
            </p>
          </div>
        </div>

        {/* Mascot placeholder */}
        <div className="w-full lg:w-64 shrink-0 bg-bg-brand-soft rounded-3xl aspect-square flex items-center justify-center overflow-hidden relative shadow-sm border border-border-default">
          <Image
            src="https://placehold.co/400x400/D4F0DF/1E9E52?text=AI+Mascot"
            alt="AI Mascot"
            fill
            className="object-cover"
          />
        </div>
      </div>

      {/* 2. Top Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Streak Saat Ini', value: `${stats.streak} Hari`, icon: Flame, iconColor: 'text-orange-500', bg: 'bg-bg-surface' },
          { label: 'Dokumen Diproses', value: `${stats.totalDocs} PDF`, icon: FileText, iconColor: 'text-blue-500', bg: 'bg-bg-surface' },
          { label: 'Kuis Diselesaikan', value: `${stats.totalQuiz} Kuis`, icon: Target, iconColor: 'text-green-primary', bg: 'bg-bg-surface' },
          { label: 'Rata-rata Skor', value: `${Math.round(stats.avgScore)}%`, icon: TrendingUp, iconColor: 'text-purple-500', bg: 'bg-bg-surface' },
        ].map((stat, idx) => (
          <div key={idx} className={`${stat.bg} p-6 rounded-3xl border border-border-subtle shadow-sm flex flex-col justify-center`}>
            <div className="w-10 h-10 rounded-full bg-bg-base flex items-center justify-center mb-4 border border-border-subtle">
              <stat.icon size={20} className={stat.iconColor} />
            </div>
            <p className="text-[10px] font-bold text-text-muted uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-2xl font-black text-text-primary">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* 3. Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Line Chart (2/3 width) */}
        <div className="lg:col-span-2 bg-bg-surface p-6 md:p-8 rounded-3xl border border-border-subtle shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-text-primary">Tren Skor Kuis</h3>
            <span className="bg-bg-base px-3 py-1 rounded-full text-xs font-bold text-text-secondary border border-border-subtle">Mingguan</span>
          </div>
          
          <div className="flex-1 min-h-[250px] w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-subtle)" />
                  <XAxis 
                    dataKey="date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} 
                    dy={10}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }} 
                  />
                  <Tooltip
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--color-bg-surface)', color: 'var(--color-text-primary)', fontWeight: 'bold' }}
                    itemStyle={{ color: 'var(--color-green-primary)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="var(--color-green-primary)" 
                    strokeWidth={4} 
                    dot={{ fill: 'var(--color-green-primary)', strokeWidth: 2, r: 6, stroke: 'var(--color-bg-surface)' }} 
                    activeDot={{ r: 8, strokeWidth: 0 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted italic">
                Belum ada data kuis yang cukup.
              </div>
            )}
          </div>
        </div>

        {/* Right: Radar Chart (1/3 width) */}
        <div className="bg-bg-surface p-6 md:p-8 rounded-3xl border border-border-subtle shadow-sm flex flex-col">
          <h3 className="text-lg font-bold text-text-primary mb-4 text-center">Taksonomi Bloom</h3>
          
          <div className="flex-1 w-full flex items-center justify-center -mt-4">
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="var(--color-border-subtle)" />
                <PolarAngleAxis 
                  dataKey="subject" 
                  tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 500 }} 
                />
                <Radar
                  name="Penguasaan"
                  dataKey="A"
                  stroke="var(--color-green-primary)"
                  strokeWidth={2}
                  fill="var(--color-bg-brand-soft)"
                  fillOpacity={0.6}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 4. AI Insights Card */}
      <div className="bg-ai-bg p-6 md:p-8 rounded-3xl border-l-8 border-ai-accent shadow-sm flex flex-col md:flex-row gap-6 items-center relative overflow-hidden">
        
        {/* Background decorative icon */}
        <div className="absolute -right-6 -bottom-10 opacity-5 pointer-events-none text-ai-accent">
          <Sparkles size={200} />
        </div>

        <div className="w-14 h-14 rounded-full bg-bg-surface flex items-center justify-center shrink-0 shadow-sm border border-ai-border z-10">
          <Sparkles className="text-ai-text" size={28} />
        </div>
        
        <div className="flex-1 z-10">
          <h3 className="text-xl font-bold text-ai-text mb-2 flex items-center gap-2">
            AI Weakness Analysis
          </h3>
          <p className="text-ai-text text-sm md:text-base leading-relaxed max-w-4xl">
            Berdasarkan evaluasi RAG pada <strong>Modul Web Programming</strong>, kamu perlu meningkatkan pemahaman di area <span className="bg-ai-accent text-bg-surface px-2 py-0.5 rounded font-bold text-xs">Menganalisis (C4)</span>, khususnya pada materi <em>React Hooks</em> dan <em>Lifecycle Methods</em>.
          </p>
          
          <div className="mt-4 flex gap-3">
            <button className="bg-bg-surface text-ai-text px-4 py-2 rounded-full text-xs font-bold border border-ai-border shadow-sm hover:bg-ai-bg/50 transition-colors">
              Pelajari Materi Rekomendasi
            </button>
            <button className="bg-ai-accent text-bg-surface px-4 py-2 rounded-full text-xs font-bold shadow-sm hover:bg-ai-text-muted transition-colors">
              Mulai Kuis Ulang
            </button>
          </div>
        </div>
      </div>

    </div>
  )
}
