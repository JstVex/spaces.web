'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Space, Position } from '@/app/types';

export default function SpaceViewPage() {
  const params = useParams();
  const router = useRouter();
  const spaceId = params.id as string;

  const [space, setSpace] = useState<Space | null>(null);
  const [character, setCharacter] = useState<string | null>(null);
  const [position, setPosition] = useState<Position>({ x: 0, y: 0 });
  const [isMoving, setIsMoving] = useState(false);
  const [messages, setMessages] = useState<{ text: string; timestamp: Date }[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [showChat, setShowChat] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  // Load space and character
  useEffect(() => {
    const savedCharacter = localStorage.getItem('character');
    if (!savedCharacter) {
      router.push('/create-character');
      return;
    }
    setCharacter(savedCharacter);

    const savedSpaces = JSON.parse(localStorage.getItem('spaces') || '[]');
    const foundSpace = savedSpaces.find((s: Space) => s.id === spaceId);

    if (!foundSpace) {
      router.push('/spaces');
      return;
    }

    setSpace(foundSpace);

    // Find initial walkable position
    for (let y = 0; y < foundSpace.gridHeight; y++) {
      for (let x = 0; x < foundSpace.gridWidth; x++) {
        if (foundSpace.grid[y][x].isWalkable) {
          setPosition({ x, y });
          return;
        }
      }
    }
    // Default to center if no walkable cells defined
    setPosition({
      x: Math.floor(foundSpace.gridWidth / 2),
      y: Math.floor(foundSpace.gridHeight / 2),
    });
  }, [spaceId, router]);

  // Handle keyboard movement
  const moveCharacter = useCallback((dx: number, dy: number) => {
    if (!space || isMoving) return;

    const newX = position.x + dx;
    const newY = position.y + dy;

    // Boundary check
    if (newX < 0 || newX >= space.gridWidth || newY < 0 || newY >= space.gridHeight) {
      return;
    }

    // Walkable check
    if (!space.grid[newY][newX].isWalkable) {
      return;
    }

    setIsMoving(true);
    setPosition({ x: newX, y: newY });

    // Check for interactive cells
    if (space.grid[newY][newX].isInteractive) {
      // Future: trigger interaction
      console.log('Interactive cell!', newX, newY);
    }

    setTimeout(() => setIsMoving(false), 100);
  }, [space, position, isMoving]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle movement if chat input is focused
      if (document.activeElement === chatInputRef.current) {
        if (e.key === 'Escape') {
          chatInputRef.current?.blur();
        }
        return;
      }

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          e.preventDefault();
          moveCharacter(0, -1);
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          e.preventDefault();
          moveCharacter(0, 1);
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          e.preventDefault();
          moveCharacter(-1, 0);
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          e.preventDefault();
          moveCharacter(1, 0);
          break;
        case 'Enter':
          e.preventDefault();
          chatInputRef.current?.focus();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [moveCharacter]);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    setMessages(prev => [...prev, { text: inputMessage, timestamp: new Date() }]);
    setInputMessage('');
  };

  if (!space || !character) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="animate-pulse-soft text-white/60">Loading space...</div>
      </div>
    );
  }

  // Calculate cell size
  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth - 320 : 800;
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight - 100 : 600;
  const cellSize = Math.min(
    viewportWidth / space.gridWidth,
    viewportHeight / space.gridHeight,
    32
  );

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/spaces"
            className="text-white/60 hover:text-white transition-colors"
          >
            &larr; Back
          </Link>
          <h1 className="text-xl font-light text-white">{space.name}</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-white/40 text-sm">
            Use WASD or Arrow keys to move
          </span>
          <button
            onClick={() => setShowChat(!showChat)}
            className={`px-3 py-1 border-2 transition-all text-sm ${
              showChat
                ? 'border-white text-white'
                : 'border-white/30 text-white/60 hover:border-white/50'
            }`}
          >
            Chat
          </button>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex">
        {/* Space view */}
        <main
          ref={containerRef}
          className="flex-1 flex items-center justify-center overflow-hidden"
          style={{ backgroundColor: space.backgroundColor }}
        >
          <div
            className="relative"
            style={{
              width: space.gridWidth * cellSize,
              height: space.gridHeight * cellSize,
            }}
          >
            {/* Grid cells */}
            <div
              className="grid absolute inset-0"
              style={{
                gridTemplateColumns: `repeat(${space.gridWidth}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${space.gridHeight}, ${cellSize}px)`,
              }}
            >
              {space.grid.map((row, rowIdx) =>
                row.map((cell, colIdx) => (
                  <div
                    key={`${rowIdx}-${colIdx}`}
                    className="border-[0.5px] border-white/5"
                    style={{
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: cell.color === 'transparent' ? 'transparent' : cell.color,
                    }}
                  />
                ))
              )}
            </div>

            {/* Character */}
            <div
              className="absolute transition-all duration-100 ease-out z-10"
              style={{
                left: position.x * cellSize,
                top: position.y * cellSize,
                width: cellSize,
                height: cellSize,
              }}
            >
              <img
                src={character}
                alt="Your character"
                className="w-full h-full object-contain"
                style={{ imageRendering: 'pixelated' }}
              />
            </div>
          </div>
        </main>

        {/* Chat panel */}
        {showChat && (
          <aside className="w-80 border-l border-white/10 flex flex-col bg-black/50">
            <div className="p-4 border-b border-white/10">
              <h2 className="text-white font-medium">Chat</h2>
              <p className="text-white/40 text-sm">Press Enter to chat</p>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-white/30 text-sm text-center py-8">
                  No messages yet. Say hello!
                </p>
              ) : (
                messages.map((msg, idx) => (
                  <div key={idx} className="flex gap-2">
                    <div className="w-8 h-8 border border-white/20 flex-shrink-0 overflow-hidden">
                      <img
                        src={character}
                        alt=""
                        className="w-full h-full object-contain"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    </div>
                    <div>
                      <p className="text-white text-sm">{msg.text}</p>
                      <p className="text-white/30 text-xs">
                        {msg.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  ref={chatInputRef}
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 bg-transparent border-2 border-white/30 text-white placeholder-white/30 focus:border-white focus:outline-none transition-colors text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-white text-black hover:bg-gray-200 transition-colors text-sm"
                >
                  Send
                </button>
              </div>
            </form>
          </aside>
        )}
      </div>
    </div>
  );
}
