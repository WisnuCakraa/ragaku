import React from 'react'
import Card from '../ui/Card'

interface ProgressStatsProps {
  totalDocs: number
  totalQuiz: number
  avgScore: number
  streak: number
}

const ProgressStats: React.FC<ProgressStatsProps> = ({ totalDocs, totalQuiz, avgScore, streak }) => {
  const stats = [
    { label: 'Total Dokumen', value: totalDocs, icon: '📄', color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Quiz', value: totalQuiz, icon: '📝', color: 'bg-green-50 text-green-600' },
    { label: 'Rata-rata Skor', value: `${Math.round(avgScore)}%`, icon: '📈', color: 'bg-purple-50 text-purple-600' },
    { label: 'Streak Belajar', value: `${streak} Hari`, icon: '🔥', color: 'bg-orange-50 text-orange-600' },
  ]

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
      {stats.map((stat, idx) => (
        <Card key={idx} className="p-4 md:p-6 border-none shadow-sm flex items-center gap-4">
          <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center text-2xl`}>
            {stat.icon}
          </div>
          <div>
            <p className="text-xs text-text-secondary mb-0.5">{stat.label}</p>
            <p className="text-xl font-bold text-text-primary">{stat.value}</p>
          </div>
        </Card>
      ))}
    </div>
  )
}

export default ProgressStats
