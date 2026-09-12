'use client'

import React, { useState, useMemo } from 'react'
import { Flame, FileText, Target, TrendingUp, Sparkles, Trophy } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import { QuizLevel } from '@/types'
import { XP_THRESHOLDS, getTierLabel, getLevelFromXp } from '@/lib/xp'
import Dropdown from '@/components/ui/Dropdown'

interface HistoryItem {
  id: string
  doc_id: string
  score: number
  created_at: string
  documents: { title: string } | null
}

interface ProgressItem {
  id: string
  doc_id: string
  xp: number
  streak: number
  avg_score: number
  total_quiz: number
  documents: { title: string } | null
}

interface ProgressDashboardProps {
  history: HistoryItem[]
  progress: ProgressItem[]
}

export function ProgressDashboard({ history, progress }: ProgressDashboardProps) {
  const [selectedDocId, setSelectedDocId] = useState<string>('all')

  // Build unique document list for the filter dropdown
  const documents = useMemo(() => {
    const docMap = new Map<string, string>()
    for (const h of history) {
      if (h.doc_id && h.documents?.title) {
        docMap.set(h.doc_id, h.documents.title)
      }
    }
    for (const p of progress) {
      if (p.doc_id && p.documents?.title) {
        docMap.set(p.doc_id, p.documents.title)
      }
    }
    return Array.from(docMap.entries()).map(([id, title]) => ({ id, title }))
  }, [history, progress])

  // Filter data based on selected document
  const filteredHistory = useMemo(() => {
    if (selectedDocId === 'all') return history
    return history.filter((h) => h.doc_id === selectedDocId)
  }, [history, selectedDocId])

  const filteredProgress = useMemo(() => {
    if (selectedDocId === 'all') return progress
    return progress.filter((p) => p.doc_id === selectedDocId)
  }, [progress, selectedDocId])

  // Compute stats from filtered data
  const stats = useMemo(() => {
    const totalDocs = selectedDocId === 'all' ? progress.length : 1
    const totalQuiz = filteredProgress.reduce((acc, curr) => acc + (curr.total_quiz || 0), 0)
    const avgScore = filteredProgress.length
      ? filteredProgress.reduce((acc, curr) => acc + (curr.avg_score || 0), 0) / filteredProgress.length
      : 0
    const streak = filteredProgress.length
      ? Math.max(...filteredProgress.map((p) => p.streak || 0))
      : 0
    return { totalDocs, totalQuiz, avgScore, streak }
  }, [filteredProgress, progress.length, selectedDocId])

  // Compute chart data from filtered history (last 10 quizzes)
  const chartData = useMemo(() => {
    return filteredHistory
      .filter((h) => h.score > 0)
      .slice(0, 10)
      .reverse()
      .map((h, i) => ({
        xKey: i + 1,
        score: h.score,
        date: new Date(h.created_at).toLocaleDateString('id-ID', {
          day: '2-digit',
          month: '2-digit',
        }),
      }))
  }, [filteredHistory])

  // Compute XP & level from filtered progress
  const currentXP = useMemo(() => {
    return filteredProgress.reduce((acc, curr) => acc + (curr.xp || 0), 0)
  }, [filteredProgress])
  const currentLevel: QuizLevel = getLevelFromXp(currentXP)

  // Target XP for the current tier (display cap).
  const targetXP = XP_THRESHOLDS[currentLevel].max
  const progressPercent = Math.min((currentXP / targetXP) * 100, 100)

  // Tier labels derived from the current level
  const tierLabel = getTierLabel(currentLevel)
  const currentTierFull = tierLabel
  const nextTierLabel =
    currentLevel === 'beginner'
      ? getTierLabel('intermediate')
      : currentLevel === 'intermediate'
        ? getTierLabel('advanced')
        : 'Max Level'

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8 animate-in fade-in duration-500">
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
        <div className="flex-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text-primary font-vietnam tracking-tight mb-2">
            Progress Belajar Saya
          </h1>
          <p className="text-text-secondary text-base mb-8">
            Lacak perjalananmu menuju penguasaan ilmu.
          </p>

          {/* Document Filter Dropdown */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-6">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted shrink-0">
              Filter Dokumen
            </span>
            <Dropdown
              value={selectedDocId}
              onChange={setSelectedDocId}
              options={[
                { value: 'all', label: 'Semua Dokumen' },
                ...documents.map((doc) => ({ value: doc.id, label: doc.title })),
              ]}
              className="sm:max-w-xs"
            />
          </div>

          <div className="bg-bg-surface p-6 rounded-3xl border border-border-subtle shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-end mb-3">
              <div>
                <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-1">Current Tier</p>
                <div className="flex items-center gap-2">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center ${currentLevel === 'beginner' ? 'bg-bronze-bg text-bronze-text' :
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
                  {nextTierLabel}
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
              {currentLevel === 'advanced'
                ? 'Kamu telah mencapai tier tertinggi!'
                : `Hanya butuh ${Math.max(targetXP - currentXP, 0)} XP lagi untuk naik ke ${nextTierLabel}!`}
            </p>
          </div>
        </div>
      </div>

      {/* 2. Top Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {[
          { label: 'Streak Saat Ini', value: `${stats.streak} Hari`, icon: Flame, iconColor: 'text-warning-text', bg: 'bg-bg-surface' },
          { label: 'Dokumen Diproses', value: `${stats.totalDocs} PDF`, icon: FileText, iconColor: 'text-info-text', bg: 'bg-bg-surface' },
          { label: 'Kuis Diselesaikan', value: `${stats.totalQuiz} Kuis`, icon: Target, iconColor: 'text-green-primary', bg: 'bg-bg-surface' },
          { label: 'Rata-rata Skor', value: `${Math.round(stats.avgScore)}%`, icon: TrendingUp, iconColor: 'text-ai-accent', bg: 'bg-bg-surface' },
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
      <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
        {/* Line Chart */}
        <div className="lg:col-span-2 bg-bg-surface p-6 md:p-8 rounded-3xl border border-border-subtle shadow-sm flex flex-col">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-lg font-bold text-text-primary">Tren Skor Kuis</h3>
            <span className="bg-bg-base px-3 py-1 rounded-full text-xs font-bold text-text-secondary border border-border-subtle">
              {selectedDocId === 'all' ? 'Semua Dokumen' : 'Dokumen Terpilih'}
            </span>
          </div>

          <div className="flex-1 min-h-62.5 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--color-border-subtle)" />
                  <XAxis
                    dataKey="xKey"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--color-text-muted)', fontSize: 12 }}
                    dy={10}
                    tickFormatter={(val) => {
                      const item = chartData[val - 1]
                      return item ? item.date : val
                    }}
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
                    labelFormatter={(val) => {
                      const item = chartData[Number(val) - 1]
                      return item ? `${item.date}` : val
                    }}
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
      </div>
    </div>
  )
}