import React from 'react'
import Card from '../ui/Card'
import { FileText, HelpCircle, BarChart2, Star } from 'lucide-react'

interface ProgressStatsProps {
  totalDocs: number
  totalQuiz: number
  avgScore: number
  totalXp?: number // Replace streak with XP based on new design
}

const ProgressStats: React.FC<ProgressStatsProps> = ({ totalDocs, totalQuiz, avgScore, totalXp = 4850 }) => {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
      {/* Total Docs */}
      <Card className="p-6 md:p-8 border-none shadow-sm rounded-4xl flex flex-col justify-between h-40">
        <FileText size={24} className="text-green-primary" />
        <div className="mt-auto">
          <p className="text-4xl font-extrabold text-text-primary font-vietnam">{totalDocs}</p>
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">TOTAL DOCS</p>
        </div>
      </Card>

      {/* Total Quizzes */}
      <Card className="p-6 md:p-8 border-none shadow-sm rounded-4xl flex flex-col justify-between h-40">
        <HelpCircle size={24} className="text-blue-500" />
        <div className="mt-auto">
          <p className="text-4xl font-extrabold text-text-primary font-vietnam">{totalQuiz}</p>
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">TOTAL QUIZZES</p>
        </div>
      </Card>

      {/* Avg Score */}
      <Card className="p-6 md:p-8 border-none shadow-sm rounded-4xl flex flex-col justify-between h-40">
        <BarChart2 size={24} className="text-purple-500" />
        <div className="mt-auto">
          <p className="text-4xl font-extrabold text-text-primary font-vietnam">{Math.round(avgScore)}%</p>
          <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mt-1">AVG SCORE</p>
        </div>
      </Card>

      {/* Total XP Gained */}
      <Card className="p-6 md:p-8 border-none shadow-md rounded-4xl flex flex-col justify-between h-40 bg-gradient-to-br from-green-400 to-green-primary text-white">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <Star size={18} className="text-white fill-white" />
        </div>
        <div className="mt-auto">
          <p className="text-4xl font-extrabold text-white font-vietnam">{totalXp.toLocaleString()}</p>
          <p className="text-[10px] font-bold text-white/80 uppercase tracking-widest mt-1">TOTAL XP GAINED</p>
        </div>
      </Card>
    </div>
  )
}

export default ProgressStats
