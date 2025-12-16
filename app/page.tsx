import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-8 text-center">
        {/* Floating decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-white/20 rounded-full animate-float" style={{ animationDelay: '0s' }} />
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-white/30 rounded-full animate-float" style={{ animationDelay: '0.5s' }} />
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-white/25 rounded-full animate-float" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 right-1/4 w-1 h-1 bg-white/20 rounded-full animate-float" style={{ animationDelay: '1.5s' }} />
          <div className="absolute bottom-1/3 right-1/2 w-2 h-2 bg-white/15 rounded-full animate-float" style={{ animationDelay: '2s' }} />
        </div>

        {/* Main content */}
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-6xl md:text-7xl font-light tracking-tight mb-6">
            <span className="text-white">Spaces</span>
          </h1>

          <p className="text-xl md:text-2xl text-white/60 font-light mb-4">
            Draw your character. Build your world.
          </p>

          <p className="text-lg text-white/40 mb-12 max-w-md mx-auto">
            A unique messaging platform where hand-drawn characters meet pixel-art spaces.
            Create, explore, and connect.
          </p>

          {/* Feature highlights */}
          <div className="flex flex-wrap justify-center gap-8 mb-12">
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 border-2 border-white/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </div>
              <span className="text-white/50 text-sm">Draw</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 border-2 border-white/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
              <span className="text-white/50 text-sm">Build</span>
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 border-2 border-white/30 flex items-center justify-center">
                <svg className="w-6 h-6 text-white/70" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-white/50 text-sm">Connect</span>
            </div>
          </div>

          {/* CTA Button */}
          <Link
            href="/create-character"
            className="inline-block px-8 py-4 bg-white text-black font-medium text-lg hover:bg-gray-200 transition-all border-2 border-white"
          >
            Enter the Void
          </Link>

          <p className="mt-6 text-white/30 text-sm">
            Start by drawing your character
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-white/30 text-sm">
        <p>Press any key to continue...</p>
      </footer>
    </div>
  );
}
