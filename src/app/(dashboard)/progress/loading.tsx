import React from 'react'

export default function ProgressLoading() {
  return (
    <div className="bg-bg-base min-h-screen">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* 1. Header Section */}
        <div className="flex flex-col lg:flex-row gap-6 justify-between items-start lg:items-center">
          <div className="flex-1 w-full">
            <div className="h-10 w-64 bg-bg-subtle animate-pulse rounded-lg mb-2"></div>
            <div className="h-5 w-80 bg-bg-subtle animate-pulse rounded-lg mb-8"></div>

            <div className="bg-bg-surface p-6 rounded-3xl border border-border-subtle shadow-sm relative overflow-hidden">
              <div className="flex justify-between items-end mb-3">
                <div className="space-y-2">
                  <div className="h-3 w-20 bg-bg-subtle animate-pulse rounded"></div>
                  <div className="h-6 w-24 bg-bg-subtle animate-pulse rounded-full"></div>
                </div>

                <div className="flex-1 flex flex-col items-center gap-1">
                  <div className="h-10 w-24 bg-bg-subtle animate-pulse rounded-lg"></div>
                  <div className="h-4 w-16 bg-bg-subtle animate-pulse rounded"></div>
                </div>

                <div className="space-y-2 flex flex-col items-end">
                  <div className="h-3 w-12 bg-bg-subtle animate-pulse rounded"></div>
                  <div className="h-6 w-20 bg-bg-subtle animate-pulse rounded-full"></div>
                </div>
              </div>

              <div className="w-full h-3 bg-bg-subtle animate-pulse rounded-full mb-4"></div>
              
              <div className="h-4 w-64 bg-bg-subtle animate-pulse rounded"></div>
            </div>
          </div>

          {/* Mascot placeholder skeleton */}
          <div className="w-full lg:w-64 shrink-0 bg-bg-subtle animate-pulse rounded-3xl aspect-square shadow-sm border border-border-subtle"></div>
        </div>

        {/* 2. Top Metrics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="bg-bg-surface p-6 rounded-3xl border border-border-subtle shadow-sm flex flex-col justify-center">
              <div className="w-10 h-10 rounded-full bg-bg-subtle animate-pulse mb-4 border border-border-subtle"></div>
              <div className="h-3 w-24 bg-bg-subtle animate-pulse rounded mb-2"></div>
              <div className="h-8 w-16 bg-bg-subtle animate-pulse rounded-lg"></div>
            </div>
          ))}
        </div>

        {/* 3. Analytics Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Line Chart (2/3 width) */}
          <div className="lg:col-span-2 bg-bg-surface p-6 md:p-8 rounded-3xl border border-border-subtle shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <div className="h-6 w-40 bg-bg-subtle animate-pulse rounded-lg"></div>
              <div className="h-6 w-20 bg-bg-subtle animate-pulse rounded-full"></div>
            </div>
            
            <div className="flex-1 min-h-[250px] w-full bg-bg-subtle animate-pulse rounded-2xl"></div>
          </div>

          {/* Right: Radar Chart (1/3 width) */}
          <div className="bg-bg-surface p-6 md:p-8 rounded-3xl border border-border-subtle shadow-sm flex flex-col">
            <div className="h-6 w-48 bg-bg-subtle animate-pulse rounded-lg mx-auto mb-4"></div>
            <div className="flex-1 w-full min-h-[260px] bg-bg-subtle animate-pulse rounded-full aspect-square mx-auto max-w-[260px]"></div>
          </div>
        </div>

        {/* 4. AI Insights Card */}
        <div className="bg-bg-surface p-6 md:p-8 rounded-3xl border border-border-subtle shadow-sm flex flex-col md:flex-row gap-6 items-center">
          <div className="w-14 h-14 rounded-full bg-bg-subtle animate-pulse shrink-0"></div>
          
          <div className="flex-1 w-full space-y-4">
            <div className="h-6 w-48 bg-bg-subtle animate-pulse rounded-lg"></div>
            <div className="space-y-2 w-full">
              <div className="h-4 w-full max-w-4xl bg-bg-subtle animate-pulse rounded"></div>
              <div className="h-4 w-3/4 max-w-2xl bg-bg-subtle animate-pulse rounded"></div>
            </div>
            
            <div className="mt-4 flex gap-3">
              <div className="h-8 w-40 bg-bg-subtle animate-pulse rounded-full"></div>
              <div className="h-8 w-32 bg-bg-subtle animate-pulse rounded-full"></div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
