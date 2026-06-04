import Link from 'next/link'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#1B4332] flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
        <div className="text-6xl mb-6">🂡</div>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">
          Find Your<br />Bridge Partner
        </h1>
        <p className="text-white/70 text-lg mb-10 max-w-sm leading-relaxed">
          Connect with compatible bridge players across Victoria. Swipe, match, and play.
        </p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <Link
            href="/register"
            className="w-full bg-[#C9A84C] text-white font-semibold py-4 rounded-full text-center text-lg hover:bg-[#b8943e] transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="w-full bg-white/10 text-white font-medium py-4 rounded-full text-center text-lg hover:bg-white/20 transition-colors border border-white/20"
          >
            Sign In
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="bg-[#F9F6EF] px-6 py-12">
        <div className="max-w-lg mx-auto">
          <h2 className="font-display text-2xl font-bold text-[#1B4332] mb-8 text-center">How it works</h2>
          <div className="flex flex-col gap-6">
            {[
              { icon: '👤', title: 'Create Your Profile', desc: 'Share your playing level, bidding system, and bridge ambitions.' },
              { icon: '🂡', title: 'Discover Players', desc: 'Swipe through compatibility-ranked profiles of Victorian bridge players.' },
              { icon: '❤️', title: 'Mutual Match', desc: "When you both like each other, contact details are revealed. Time to deal!" },
            ].map(f => (
              <div key={f.title} className="flex gap-4 items-start">
                <div className="w-12 h-12 rounded-full bg-[#1B4332]/10 flex items-center justify-center text-2xl flex-shrink-0">{f.icon}</div>
                <div>
                  <h3 className="font-semibold text-[#1B4332] mb-1">{f.title}</h3>
                  <p className="text-sm text-[#6B6B6B] leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer className="bg-[#F9F6EF] border-t border-gray-200 py-6 text-center text-xs text-[#6B6B6B]">
        Bridge Partner Finder · Victoria, Australia
      </footer>
    </div>
  )
}
