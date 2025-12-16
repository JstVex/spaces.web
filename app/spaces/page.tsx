'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Space } from '@/app/types';

// Mock data for now - will be replaced with backend calls
const mockSpaces: Space[] = [];

export default function SpacesPage() {
  const router = useRouter();
  const [character, setCharacter] = useState<string | null>(null);
  const [spaces, setSpaces] = useState<Space[]>(mockSpaces);

  useEffect(() => {
    // Check if user has a character
    const savedCharacter = localStorage.getItem('character');
    if (!savedCharacter) {
      router.push('/create-character');
      return;
    }
    setCharacter(savedCharacter);

    // Load spaces from localStorage
    const savedSpaces = localStorage.getItem('spaces');
    if (savedSpaces) {
      setSpaces(JSON.parse(savedSpaces));
    }
  }, [router]);

  if (!character) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-pulse-soft text-white/60">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-2xl font-light text-white">
            Spaces
          </Link>

          <div className="flex items-center gap-4">
            {/* Character preview */}
            <Link href="/create-character" className="group flex items-center gap-2">
              <div className="w-10 h-10 border-2 border-white/30 group-hover:border-white/60 transition-colors overflow-hidden">
                <img
                  src={character}
                  alt="Your character"
                  className="w-full h-full object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
              <span className="text-white/50 group-hover:text-white/70 text-sm transition-colors">
                Edit
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-light text-white">Your Spaces</h1>
          <Link
            href="/spaces/create"
            className="px-6 py-2 bg-white text-black font-medium hover:bg-gray-200 transition-all border-2 border-white"
          >
            Create Space
          </Link>
        </div>

        {spaces.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-24 h-24 border-2 border-white/20 flex items-center justify-center mb-6">
              <svg className="w-12 h-12 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
              </svg>
            </div>
            <h2 className="text-xl text-white/70 mb-2">No spaces yet</h2>
            <p className="text-white/40 mb-8 max-w-md">
              Create your first space to start exploring. Spaces are pixel-art worlds where you and your friends can hang out.
            </p>
            <Link
              href="/spaces/create"
              className="px-6 py-3 bg-white text-black font-medium hover:bg-gray-200 transition-all border-2 border-white"
            >
              Create Your First Space
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {spaces.map((space) => (
              <Link
                key={space.id}
                href={`/spaces/${space.id}`}
                className="group border-2 border-white/20 hover:border-white/50 transition-all p-4"
              >
                {/* Space preview */}
                <div
                  className="aspect-video mb-4 overflow-hidden"
                  style={{ backgroundColor: space.backgroundColor }}
                >
                  <SpacePreview space={space} />
                </div>
                <h3 className="text-lg text-white group-hover:text-white/90 transition-colors">
                  {space.name}
                </h3>
                <p className="text-white/40 text-sm">
                  {space.gridWidth}x{space.gridHeight} grid
                </p>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function SpacePreview({ space }: { space: Space }) {
  const cellSize = Math.min(200 / space.gridWidth, 150 / space.gridHeight);

  return (
    <div
      className="w-full h-full flex items-center justify-center"
      style={{ backgroundColor: space.backgroundColor }}
    >
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${space.gridWidth}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${space.gridHeight}, ${cellSize}px)`,
        }}
      >
        {space.grid.flat().map((cell, idx) => (
          <div
            key={idx}
            style={{
              width: cellSize,
              height: cellSize,
              backgroundColor: cell.color,
            }}
          />
        ))}
      </div>
    </div>
  );
}
