'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { SpaceCell } from '@/app/types';

interface SpaceEditorProps {
  width: number;
  height: number;
  backgroundColor: string;
  accentColor: string;
  spaceName: string;
  onSave: (grid: SpaceCell[][]) => void;
  onBack: () => void;
}

type EditorTool = 'paint' | 'erase' | 'fill' | 'walkable' | 'interactive';

const PALETTE_COLORS = [
  '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
  '#FFC0CB', '#A52A2A', '#808080', '#C0C0C0', '#000080',
  '#008000', '#800000', '#008080', '#FFD700', '#F5DEB3',
  '#2D1B2E', '#574B60', '#937C8A', '#D4A5A5', '#F0E4D7',
  '#1a1a2e', '#16213e', '#0f3460', '#e94560', '#533483',
];

export function SpaceEditor({
  width,
  height,
  backgroundColor,
  accentColor,
  spaceName,
  onSave,
  onBack,
}: SpaceEditorProps) {
  // Initialize grid
  const createEmptyGrid = useCallback((): SpaceCell[][] => {
    return Array.from({ length: height }, () =>
      Array.from({ length: width }, () => ({
        color: 'transparent',
        isWalkable: true,
        isInteractive: false,
      }))
    );
  }, [width, height]);

  const [grid, setGrid] = useState<SpaceCell[][]>(createEmptyGrid);
  const [tool, setTool] = useState<EditorTool>('paint');
  const [color, setColor] = useState(accentColor);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [showZones, setShowZones] = useState(false);
  const [history, setHistory] = useState<SpaceCell[][][]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const gridRef = useRef<HTMLDivElement>(null);

  // Save initial state to history
  useEffect(() => {
    const initialGrid = createEmptyGrid();
    setGrid(initialGrid);
    setHistory([initialGrid]);
    setHistoryIndex(0);
  }, [createEmptyGrid]);

  const saveToHistory = useCallback((newGrid: SpaceCell[][]) => {
    setHistory(prev => [...prev.slice(0, historyIndex + 1), newGrid]);
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setGrid(history[newIndex]);
      setHistoryIndex(newIndex);
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setGrid(history[newIndex]);
      setHistoryIndex(newIndex);
    }
  }, [history, historyIndex]);

  const handleCellAction = (row: number, col: number) => {
    const newGrid = grid.map(r => r.map(c => ({ ...c })));

    switch (tool) {
      case 'paint':
        newGrid[row][col].color = color;
        break;
      case 'erase':
        newGrid[row][col].color = 'transparent';
        break;
      case 'fill':
        floodFill(newGrid, row, col, grid[row][col].color, color);
        break;
      case 'walkable':
        newGrid[row][col].isWalkable = !grid[row][col].isWalkable;
        break;
      case 'interactive':
        newGrid[row][col].isInteractive = !grid[row][col].isInteractive;
        break;
    }

    setGrid(newGrid);

    if (tool === 'fill' || tool === 'walkable' || tool === 'interactive') {
      saveToHistory(newGrid);
    }
  };

  const floodFill = (
    grid: SpaceCell[][],
    row: number,
    col: number,
    targetColor: string,
    fillColor: string
  ) => {
    if (targetColor === fillColor) return;

    const stack: [number, number][] = [[row, col]];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const [r, c] = stack.pop()!;
      const key = `${r},${c}`;

      if (visited.has(key)) continue;
      if (r < 0 || r >= height || c < 0 || c >= width) continue;
      if (grid[r][c].color !== targetColor) continue;

      visited.add(key);
      grid[r][c].color = fillColor;

      stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
    }
  };

  const handleMouseDown = (row: number, col: number) => {
    setIsDrawing(true);
    handleCellAction(row, col);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (isDrawing && (tool === 'paint' || tool === 'erase')) {
      handleCellAction(row, col);
    }
  };

  const handleMouseUp = () => {
    if (isDrawing && (tool === 'paint' || tool === 'erase')) {
      saveToHistory(grid);
    }
    setIsDrawing(false);
  };

  const handleSave = () => {
    onSave(grid);
  };

  const clearGrid = () => {
    const newGrid = createEmptyGrid();
    setGrid(newGrid);
    saveToHistory(newGrid);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          redo();
        } else {
          undo();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Calculate cell size based on viewport
  const maxWidth = typeof window !== 'undefined' ? Math.min(800, window.innerWidth - 100) : 800;
  const maxHeight = typeof window !== 'undefined' ? Math.min(500, window.innerHeight - 300) : 500;
  const cellSize = Math.min(maxWidth / width, maxHeight / height);

  return (
    <div className="min-h-screen bg-black flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-full mx-auto flex items-center justify-between">
          <button
            onClick={onBack}
            className="text-white/60 hover:text-white transition-colors"
          >
            &larr; Back
          </button>
          <h1 className="text-xl font-light text-white">{spaceName}</h1>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-white text-black font-medium hover:bg-gray-200 transition-all border-2 border-white"
          >
            Save Space
          </button>
        </div>
      </header>

      {/* Main editor area */}
      <div className="flex-1 flex">
        {/* Toolbar */}
        <aside className="w-64 border-r border-white/10 p-4 flex flex-col gap-6">
          {/* Tools */}
          <div>
            <h3 className="text-white/50 text-sm mb-3">Tools</h3>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTool('paint')}
                className={`p-3 border-2 transition-all ${
                  tool === 'paint'
                    ? 'border-white bg-white/10'
                    : 'border-white/30 hover:border-white/50'
                }`}
                title="Paint"
              >
                <svg className="w-5 h-5 mx-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button
                onClick={() => setTool('erase')}
                className={`p-3 border-2 transition-all ${
                  tool === 'erase'
                    ? 'border-white bg-white/10'
                    : 'border-white/30 hover:border-white/50'
                }`}
                title="Erase"
              >
                <svg className="w-5 h-5 mx-auto text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
              <button
                onClick={() => setTool('fill')}
                className={`p-3 border-2 transition-all ${
                  tool === 'fill'
                    ? 'border-white bg-white/10'
                    : 'border-white/30 hover:border-white/50'
                }`}
                title="Fill"
              >
                <svg className="w-5 h-5 mx-auto text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 11h-6V5h-2v6H5v2h6v6h2v-6h6z" />
                </svg>
              </button>
            </div>
          </div>

          {/* Zone Tools */}
          <div>
            <h3 className="text-white/50 text-sm mb-3">Zones</h3>
            <div className="flex gap-2">
              <button
                onClick={() => setTool('walkable')}
                className={`flex-1 p-2 border-2 transition-all text-xs ${
                  tool === 'walkable'
                    ? 'border-red-500 bg-red-500/20 text-red-300'
                    : 'border-white/30 text-white/70 hover:border-white/50'
                }`}
              >
                Walkable
              </button>
              <button
                onClick={() => setTool('interactive')}
                className={`flex-1 p-2 border-2 transition-all text-xs ${
                  tool === 'interactive'
                    ? 'border-blue-500 bg-blue-500/20 text-blue-300'
                    : 'border-white/30 text-white/70 hover:border-white/50'
                }`}
              >
                Interactive
              </button>
            </div>
          </div>

          {/* Color Palette */}
          <div>
            <h3 className="text-white/50 text-sm mb-3">Colors</h3>
            <div className="grid grid-cols-5 gap-1.5">
              {PALETTE_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 border-2 transition-all ${
                    color === c
                      ? 'border-white scale-110'
                      : 'border-white/20 hover:border-white/40'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <div className="flex items-center gap-2 mt-3">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-8 h-8 cursor-pointer bg-transparent"
              />
              <span className="text-white/50 text-sm">Custom</span>
            </div>
          </div>

          {/* View Options */}
          <div>
            <h3 className="text-white/50 text-sm mb-3">View</h3>
            <div className="flex flex-col gap-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showGrid}
                  onChange={(e) => setShowGrid(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-white/70 text-sm">Show Grid</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showZones}
                  onChange={(e) => setShowZones(e.target.checked)}
                  className="w-4 h-4"
                />
                <span className="text-white/70 text-sm">Show Zones</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-auto">
            <div className="flex gap-2">
              <button
                onClick={undo}
                disabled={historyIndex <= 0}
                className="flex-1 px-3 py-2 border-2 border-white/30 text-white/70 hover:border-white hover:text-white disabled:opacity-30 transition-all text-sm"
              >
                Undo
              </button>
              <button
                onClick={redo}
                disabled={historyIndex >= history.length - 1}
                className="flex-1 px-3 py-2 border-2 border-white/30 text-white/70 hover:border-white hover:text-white disabled:opacity-30 transition-all text-sm"
              >
                Redo
              </button>
            </div>
            <button
              onClick={clearGrid}
              className="w-full mt-2 px-3 py-2 border-2 border-red-500/50 text-red-400 hover:border-red-500 hover:text-red-300 transition-all text-sm"
            >
              Clear All
            </button>
          </div>
        </aside>

        {/* Canvas Area */}
        <main className="flex-1 flex items-center justify-center p-8 overflow-auto">
          <div
            ref={gridRef}
            className="relative select-none"
            style={{ backgroundColor }}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div
              className="grid"
              style={{
                gridTemplateColumns: `repeat(${width}, ${cellSize}px)`,
                gridTemplateRows: `repeat(${height}, ${cellSize}px)`,
              }}
            >
              {grid.map((row, rowIdx) =>
                row.map((cell, colIdx) => (
                  <div
                    key={`${rowIdx}-${colIdx}`}
                    className={`relative ${showGrid ? 'border-[0.5px] border-white/10' : ''}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      backgroundColor: cell.color === 'transparent' ? 'transparent' : cell.color,
                    }}
                    onMouseDown={() => handleMouseDown(rowIdx, colIdx)}
                    onMouseEnter={() => handleMouseEnter(rowIdx, colIdx)}
                  >
                    {/* Zone indicators */}
                    {showZones && !cell.isWalkable && (
                      <div className="absolute inset-0 bg-red-500/30 border border-red-500/50" />
                    )}
                    {showZones && cell.isInteractive && (
                      <div className="absolute inset-0 bg-blue-500/30 border border-blue-500/50" />
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
