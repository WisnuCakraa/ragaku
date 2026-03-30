import React from 'react'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Card from '@/components/ui/Card'

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-linear-to-br from-brand-dark to-brand-primary py-20 px-4 sm:px-6 lg:px-8 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl sm:text-6xl font-extrabold mb-6 animate-in fade-in slide-in-from-bottom duration-700">
            Belajar Lebih Cerdas dengan AI
          </h1>
          <p className="text-xl sm:text-2xl text-blue-100 max-w-3xl mx-auto mb-10 opacity-90 delay-200 animate-in fade-in slide-in-from-bottom duration-700">
            Platform belajar cerdas berbasis RAG untuk membantumu kuasai materi kuliah lebih cepat. Upload materi, tanya AI, dan uji pemahamanmu.
          </p>
          <Link href="/dashboard">
            <Button size="lg" className="bg-white text-brand-dark hover:bg-blue-50 border-none px-8 py-4 font-bold shadow-lg transform transition-transform hover:scale-105">
              Mulai Belajar Sekarang
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-bg-base">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="heading-2 mb-4">Fitur Unggulan</h2>
            <div className="w-16 h-1 bg-brand-primary mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow border-none bg-bg-subtle p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">📤</div>
              <h3 className="heading-3 mb-3">Upload Materi</h3>
              <p className="text-text-secondary">
                Upload PDF kuliah kamu, AI langsung siap membantu merangkum dan menjawab pertanyaanmu.
              </p>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-none bg-bg-subtle p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">🤖</div>
              <h3 className="heading-3 mb-3">Chat dengan AI</h3>
              <p className="text-text-secondary">
                Tanya apa saja tentang materimu, AI akan menjawab akurat disertai referensi halaman dokumen.
              </p>
            </Card>

            <Card className="hover:shadow-lg transition-shadow border-none bg-bg-subtle p-8 text-center">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl">🎯</div>
              <h3 className="heading-3 mb-3">Quiz Adaptif</h3>
              <p className="text-text-secondary">
                Uji pemahaman dengan soal yang menyesuaikan levelmu: Beginner, Intermediate, hingga Advanced.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-bg-subtle">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="heading-2 mb-4">Cara Kerja</h2>
            <p className="text-text-secondary">Alur belajarmu di ragaku cukup dalam 4 langkah mudah</p>
          </div>
          
          <div className="space-y-12">
            {[
              { step: 1, title: 'Upload PDF', desc: 'Unggah materi kuliah dalam format PDF ke dashboard.' },
              { step: 2, title: 'Tanya AI', desc: 'Diskusikan bagian yang sulit dipahami langsung dengan AI pendampingmu.' },
              { step: 3, title: 'Kerjakan Quiz', desc: 'Ambil kuis otomatis untuk memvalidasi pemahamanmu materi demi materi.' },
              { step: 4, title: 'Pantau Progress', desc: 'Lihat perkembangan skormu dan biarkan AI menaikkan level belajarmu.' },
            ].map((item, idx) => (
              <div key={idx} className="flex gap-6 items-start">
                <div className="flex-shrink-0 w-12 h-12 bg-brand-primary text-white rounded-full flex items-center justify-center font-bold text-xl">
                  {item.step}
                </div>
                <div>
                  <h3 className="heading-3 mb-1">{item.title}</h3>
                  <p className="text-text-secondary">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-brand-dark text-white text-center">
        <h2 className="text-3xl font-bold mb-8">Siap Memaksimalkan Potensi Belajarmu?</h2>
        <Link href="/dashboard">
          <Button size="lg" className="px-10">Mulai Perjalanan Belajarmu</Button>
        </Link>
      </section>
    </div>
  )
}
