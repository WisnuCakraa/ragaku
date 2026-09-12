// app/quiz/generating/page.tsx
// Page — composition only.
// Fetches search params and passes to the GeneratingQuizLoader organism.
// No inline UI, no styling here.
//
// To animate steps in production, convert this to a Client Component
// and poll your backend or use a Zustand/context store:
//
//   'use client'
//   const [step, setStep] = useState(0)
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setStep(s => Math.min(s + 1, 2))
//     }, 2000)
//     return () => clearInterval(interval)
//   }, [])

import { GeneratingQuizLoader } from '@/components/organisms/GeneratingQuizLoader'

// Skip static prerender — komponen client-heavy tidak cocok di-prerender.
export const dynamic = 'force-dynamic'

interface GeneratingPageProps {
  searchParams: { file?: string }
}

export default function GeneratingQuizPage({ searchParams }: GeneratingPageProps) {
  return (
    <GeneratingQuizLoader
      fileName={searchParams.file}
      currentStep={0}
    />
  )
}