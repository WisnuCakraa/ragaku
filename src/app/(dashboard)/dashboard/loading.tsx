import React from 'react'

export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-10 animate-pulse">
      {/* Header Skeleton */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-4">
        <div className="flex flex-col gap-3">
          <div className="h-10 w-64 bg-bg-subtle rounded-xl"></div>
          <div className="h-5 w-80 bg-bg-subtle rounded-lg"></div>
        </div>
        
        {/* User Level Pill Skeleton */}
        <div className="flex items-center gap-4 bg-bg-surface px-5 py-2.5 rounded-full shadow-sm shrink-0 w-[200px]">
          <div className="w-10 h-10 rounded-full bg-bg-subtle shrink-0"></div>
          <div className="flex flex-col gap-2 w-full">
            <div className="h-3 w-16 bg-bg-subtle rounded-md"></div>
            <div className="h-4 w-24 bg-bg-subtle rounded-md"></div>
          </div>
        </div>
      </header>

      {/* Stats Section Skeleton */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-10">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-6 md:p-8 border-none shadow-sm rounded-4xl flex flex-col justify-between h-40 bg-bg-surface">
            <div className="w-8 h-8 rounded-full bg-bg-subtle mb-4"></div>
            <div className="mt-auto flex flex-col gap-2">
              <div className="h-10 w-16 bg-bg-subtle rounded-lg"></div>
              <div className="h-3 w-24 bg-bg-subtle rounded-md mt-1"></div>
            </div>
          </div>
        ))}
      </section>

      {/* Main Content Grid Skeleton */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Recent Knowledge Bases */}
        <div className="lg:col-span-2 flex flex-col h-full">
          <div className="flex items-center justify-between mb-6">
            <div className="h-7 w-48 bg-bg-subtle rounded-lg"></div>
            <div className="h-4 w-16 bg-bg-subtle rounded-md"></div>
          </div>

          <div className="flex flex-col gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4 rounded-3xl bg-bg-surface shadow-sm h-20">
                <div className="w-12 h-12 rounded-xl bg-bg-subtle shrink-0"></div>
                <div className="flex-1 flex flex-col justify-center gap-3">
                  <div className="h-4 w-3/4 bg-bg-subtle rounded-md"></div>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-bg-subtle rounded-full"></div>
                    <div className="h-3 w-12 bg-bg-subtle rounded-md shrink-0"></div>
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-bg-subtle shrink-0"></div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Ingest Card */}
        <div className="lg:col-span-1">
          <div className="flex flex-col items-center justify-center p-8 bg-bg-subtle border-2 border-dashed border-border-default rounded-4xl text-center h-full min-h-[360px]">
            <div className="w-16 h-16 bg-bg-surface rounded-full shadow-sm mb-6"></div>
            <div className="h-6 w-40 bg-bg-surface rounded-lg mb-4"></div>
            <div className="h-4 w-48 bg-bg-surface rounded-md mb-2"></div>
            <div className="h-4 w-40 bg-bg-surface rounded-md mb-8"></div>
            
            <div className="w-full max-w-[200px] h-12 bg-bg-surface rounded-full mb-6"></div>
            <div className="h-3 w-32 bg-bg-surface rounded-md mt-auto"></div>
          </div>
        </div>
      </section>
    </div>
  )
}
