'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { DrawingTool } from '@/app/types';

interface CharacterCanvasProps {
  width?: number;
  height?: number;
  onSave?: (imageData: string) => void;
  initialImage?: string;
}

const COLORS = [
  '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF',
  '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
  '#FFC0CB', '#A52A2A', '#808080', '#C0C0C0', '#000080',
  '#008000', '#800000', '#008080', '#FFD700', '#F5DEB3',
];

const BRUSH_SIZES = [2, 4, 8, 12, 16, 24];

export function CharacterCanvas({
  width = 256,
  height = 256,
  onSave,
  initialImage
}: CharacterCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<DrawingTool>('brush');
  const [color, setColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(4);
  const [lastPos, setLastPos] = useState<{ x: number; y: number } | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Initialize canvas with white background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (initialImage) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        saveToHistory();
      };
      img.src = initialImage;
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      saveToHistory();
    }
  }, [initialImage, width, height]);

  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, width, height);
    setHistory(prev => [...prev.slice(0, historyIndex + 1), imageData]);
    setHistoryIndex(prev => prev + 1);
  }, [historyIndex, width, height]);

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newIndex = historyIndex - 1;
    ctx.putImageData(history[newIndex], 0, 0);
    setHistoryIndex(newIndex);
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newIndex = historyIndex + 1;
    ctx.putImageData(history[newIndex], 0, 0);
    setHistoryIndex(newIndex);
  }, [history, historyIndex]);

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const draw = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = brushSize;

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
    }

    if (lastPos) {
      ctx.beginPath();
      ctx.moveTo(lastPos.x, lastPos.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
      ctx.fillStyle = tool === 'eraser' ? 'rgba(0,0,0,1)' : color;
      ctx.fill();
    }

    setLastPos({ x, y });
  };

  const floodFill = (startX: number, startY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    const startIdx = (Math.floor(startY) * width + Math.floor(startX)) * 4;
    const startR = data[startIdx];
    const startG = data[startIdx + 1];
    const startB = data[startIdx + 2];
    const startA = data[startIdx + 3];

    // Parse fill color
    const fillColor = hexToRgb(color);
    if (!fillColor) return;

    // Don't fill if clicking on same color
    if (startR === fillColor.r && startG === fillColor.g && startB === fillColor.b && startA === 255) {
      return;
    }

    const stack: [number, number][] = [[Math.floor(startX), Math.floor(startY)]];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const [x, y] = stack.pop()!;
      const key = `${x},${y}`;

      if (visited.has(key)) continue;
      if (x < 0 || x >= width || y < 0 || y >= height) continue;

      const idx = (y * width + x) * 4;

      if (data[idx] !== startR || data[idx + 1] !== startG ||
          data[idx + 2] !== startB || data[idx + 3] !== startA) {
        continue;
      }

      visited.add(key);
      data[idx] = fillColor.r;
      data[idx + 1] = fillColor.g;
      data[idx + 2] = fillColor.b;
      data[idx + 3] = 255;

      stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }

    ctx.putImageData(imageData, 0, 0);
  };

  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16),
    } : null;
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const { x, y } = getCanvasCoordinates(e);

    if (tool === 'fill') {
      floodFill(x, y);
      saveToHistory();
    } else {
      setIsDrawing(true);
      draw(x, y);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const { x, y } = getCanvasCoordinates(e);
    draw(x, y);
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setLastPos(null);
      saveToHistory();
    }
  };

  const handleMouseLeave = () => {
    if (isDrawing) {
      setIsDrawing(false);
      setLastPos(null);
      saveToHistory();
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    saveToHistory();
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onSave) return;

    const imageData = canvas.toDataURL('image/png');
    onSave(imageData);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
      e.preventDefault();
      if (e.shiftKey) {
        redo();
      } else {
        undo();
      }
    }
  }, [undo, redo]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Canvas */}
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          className="border-2 border-white cursor-crosshair bg-white"
          style={{
            width: width * 1.5,
            height: height * 1.5,
            imageRendering: 'pixelated'
          }}
        />
      </div>

      {/* Tools */}
      <div className="flex flex-col gap-4 w-full max-w-md">
        {/* Tool Selection */}
        <div className="flex gap-2 justify-center">
          <button
            onClick={() => setTool('brush')}
            className={`px-4 py-2 border-2 transition-all ${
              tool === 'brush'
                ? 'bg-white text-black border-white'
                : 'bg-transparent text-white border-white/50 hover:border-white'
            }`}
          >
            Brush
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`px-4 py-2 border-2 transition-all ${
              tool === 'eraser'
                ? 'bg-white text-black border-white'
                : 'bg-transparent text-white border-white/50 hover:border-white'
            }`}
          >
            Eraser
          </button>
          <button
            onClick={() => setTool('fill')}
            className={`px-4 py-2 border-2 transition-all ${
              tool === 'fill'
                ? 'bg-white text-black border-white'
                : 'bg-transparent text-white border-white/50 hover:border-white'
            }`}
          >
            Fill
          </button>
        </div>

        {/* Brush Size */}
        <div className="flex flex-col gap-2">
          <span className="text-white/70 text-sm text-center">Brush Size</span>
          <div className="flex gap-2 justify-center">
            {BRUSH_SIZES.map((size) => (
              <button
                key={size}
                onClick={() => setBrushSize(size)}
                className={`w-10 h-10 border-2 flex items-center justify-center transition-all ${
                  brushSize === size
                    ? 'bg-white border-white'
                    : 'bg-transparent border-white/50 hover:border-white'
                }`}
              >
                <div
                  className={`rounded-full ${brushSize === size ? 'bg-black' : 'bg-white'}`}
                  style={{ width: Math.min(size, 24), height: Math.min(size, 24) }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Color Palette */}
        <div className="flex flex-col gap-2">
          <span className="text-white/70 text-sm text-center">Colors</span>
          <div className="flex flex-wrap gap-2 justify-center">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-8 h-8 border-2 transition-all ${
                  color === c
                    ? 'border-white scale-110'
                    : 'border-white/30 hover:border-white/60'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          {/* Custom Color */}
          <div className="flex items-center gap-2 justify-center mt-2">
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="w-10 h-10 cursor-pointer bg-transparent"
            />
            <span className="text-white/70 text-sm">Custom Color</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 justify-center mt-4">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="px-4 py-2 border-2 border-white/50 text-white/70 hover:border-white hover:text-white disabled:opacity-30 disabled:hover:border-white/50 disabled:hover:text-white/70 transition-all"
          >
            Undo
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="px-4 py-2 border-2 border-white/50 text-white/70 hover:border-white hover:text-white disabled:opacity-30 disabled:hover:border-white/50 disabled:hover:text-white/70 transition-all"
          >
            Redo
          </button>
          <button
            onClick={clearCanvas}
            className="px-4 py-2 border-2 border-red-500/50 text-red-400 hover:border-red-500 hover:text-red-300 transition-all"
          >
            Clear
          </button>
        </div>

        {/* Save Button */}
        {onSave && (
          <button
            onClick={handleSave}
            className="mt-4 px-8 py-3 bg-white text-black font-medium hover:bg-gray-200 transition-all border-2 border-white"
          >
            Save Character
          </button>
        )}
      </div>
    </div>
  );
}
