'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Space, SpaceCell } from '@/app/types';
import { SpaceEditor } from '@/app/components/space/SpaceEditor';

const GRID_PRESETS = [
  { name: 'Small', width: 16, height: 16 },
  { name: 'Medium', width: 24, height: 24 },
  { name: 'Large', width: 32, height: 32 },
  { name: 'Wide', width: 32, height: 16 },
  { name: 'Tall', width: 16, height: 32 },
];

const TEMPLATES = [
  {
    name: 'White Space',
    description: 'A vast empty void. Pure and infinite.',
    backgroundColor: '#FFFFFF',
    accentColor: '#000000',
  },
  {
    name: 'Black Space',
    description: 'Darkness surrounds you. Comforting or terrifying?',
    backgroundColor: '#000000',
    accentColor: '#FFFFFF',
  },
  {
    name: 'Dream Room',
    description: 'A cozy space between thoughts.',
    backgroundColor: '#1a1a2e',
    accentColor: '#e94560',
  },
  {
    name: 'Ocean Floor',
    description: 'Deep beneath the waves.',
    backgroundColor: '#0a1628',
    accentColor: '#00d4ff',
  },
];

export default function CreateSpacePage() {
  const router = useRouter();
  const [step, setStep] = useState<'settings' | 'editor'>('settings');
  const [spaceName, setSpaceName] = useState('');
  const [selectedPreset, setSelectedPreset] = useState(GRID_PRESETS[1]);
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0]);
  const [customWidth, setCustomWidth] = useState(24);
  const [customHeight, setCustomHeight] = useState(24);
  const [useCustomSize, setUseCustomSize] = useState(false);

  useEffect(() => {
    const character = localStorage.getItem('character');
    if (!character) {
      router.push('/create-character');
    }
  }, [router]);

  const gridWidth = useCustomSize ? customWidth : selectedPreset.width;
  const gridHeight = useCustomSize ? customHeight : selectedPreset.height;

  const handleStartEditing = () => {
    if (!spaceName.trim()) {
      alert('Please enter a name for your space');
      return;
    }
    setStep('editor');
  };

  const handleSaveSpace = (grid: SpaceCell[][]) => {
    const newSpace: Space = {
      id: Date.now().toString(),
      name: spaceName,
      ownerId: 'local-user',
      gridWidth,
      gridHeight,
      cellSize: 16,
      grid,
      backgroundColor: selectedTemplate.backgroundColor,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Save to localStorage
    const existingSpaces = JSON.parse(localStorage.getItem('spaces') || '[]');
    existingSpaces.push(newSpace);
    localStorage.setItem('spaces', JSON.stringify(existingSpaces));

    router.push(`/spaces/${newSpace.id}`);
  };

  if (step === 'editor') {
    return (
      <SpaceEditor
        width={gridWidth}
        height={gridHeight}
        backgroundColor={selectedTemplate.backgroundColor}
        accentColor={selectedTemplate.accentColor}
        spaceName={spaceName}
        onSave={handleSaveSpace}
        onBack={() => setStep('settings')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/spaces" className="text-white/60 hover:text-white transition-colors">
            &larr; Back to Spaces
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-light text-white text-center mb-2">Create a Space</h1>
        <p className="text-white/50 text-center mb-12">
          Design your pixel world where you and friends can hang out
        </p>

        <div className="space-y-12">
          {/* Space Name */}
          <div>
            <label className="block text-white/70 text-sm mb-2">Space Name</label>
            <input
              type="text"
              value={spaceName}
              onChange={(e) => setSpaceName(e.target.value)}
              placeholder="Enter a name for your space..."
              className="w-full px-4 py-3 bg-transparent border-2 border-white/30 text-white placeholder-white/30 focus:border-white focus:outline-none transition-colors"
            />
          </div>

          {/* Template Selection */}
          <div>
            <label className="block text-white/70 text-sm mb-4">Choose a Theme</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {TEMPLATES.map((template) => (
                <button
                  key={template.name}
                  onClick={() => setSelectedTemplate(template)}
                  className={`p-4 border-2 transition-all text-left ${
                    selectedTemplate.name === template.name
                      ? 'border-white'
                      : 'border-white/20 hover:border-white/40'
                  }`}
                >
                  <div
                    className="w-full aspect-video mb-3 border border-white/10"
                    style={{ backgroundColor: template.backgroundColor }}
                  >
                    <div className="w-full h-full flex items-center justify-center">
                      <div
                        className="w-3 h-3"
                        style={{ backgroundColor: template.accentColor }}
                      />
                    </div>
                  </div>
                  <h3 className="text-white text-sm font-medium">{template.name}</h3>
                  <p className="text-white/40 text-xs mt-1">{template.description}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Grid Size */}
          <div>
            <label className="block text-white/70 text-sm mb-4">Grid Size</label>

            {/* Presets */}
            <div className="flex flex-wrap gap-3 mb-4">
              {GRID_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => {
                    setSelectedPreset(preset);
                    setUseCustomSize(false);
                  }}
                  className={`px-4 py-2 border-2 transition-all ${
                    !useCustomSize && selectedPreset.name === preset.name
                      ? 'border-white bg-white text-black'
                      : 'border-white/30 text-white/70 hover:border-white/50'
                  }`}
                >
                  {preset.name} ({preset.width}x{preset.height})
                </button>
              ))}
              <button
                onClick={() => setUseCustomSize(true)}
                className={`px-4 py-2 border-2 transition-all ${
                  useCustomSize
                    ? 'border-white bg-white text-black'
                    : 'border-white/30 text-white/70 hover:border-white/50'
                }`}
              >
                Custom
              </button>
            </div>

            {/* Custom Size Inputs */}
            {useCustomSize && (
              <div className="flex gap-4 items-center animate-fade-in">
                <div className="flex items-center gap-2">
                  <label className="text-white/50 text-sm">Width:</label>
                  <input
                    type="number"
                    min={8}
                    max={64}
                    value={customWidth}
                    onChange={(e) => setCustomWidth(Math.min(64, Math.max(8, parseInt(e.target.value) || 8)))}
                    className="w-20 px-3 py-2 bg-transparent border-2 border-white/30 text-white focus:border-white focus:outline-none transition-colors"
                  />
                </div>
                <span className="text-white/30">x</span>
                <div className="flex items-center gap-2">
                  <label className="text-white/50 text-sm">Height:</label>
                  <input
                    type="number"
                    min={8}
                    max={64}
                    value={customHeight}
                    onChange={(e) => setCustomHeight(Math.min(64, Math.max(8, parseInt(e.target.value) || 8)))}
                    className="w-20 px-3 py-2 bg-transparent border-2 border-white/30 text-white focus:border-white focus:outline-none transition-colors"
                  />
                </div>
              </div>
            )}

            <p className="text-white/30 text-sm mt-4">
              Total cells: {gridWidth * gridHeight}
            </p>
          </div>

          {/* Preview */}
          <div>
            <label className="block text-white/70 text-sm mb-4">Preview</label>
            <div
              className="w-full aspect-video border-2 border-white/20 flex items-center justify-center"
              style={{ backgroundColor: selectedTemplate.backgroundColor }}
            >
              <div
                className="border border-white/10"
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${gridWidth}, 1fr)`,
                  width: Math.min(400, gridWidth * 10),
                  height: Math.min(300, gridHeight * 10),
                  backgroundColor: selectedTemplate.backgroundColor,
                }}
              >
                {Array.from({ length: gridWidth * gridHeight }).map((_, i) => (
                  <div
                    key={i}
                    className="border-[0.5px]"
                    style={{ borderColor: `${selectedTemplate.accentColor}20` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Continue Button */}
          <div className="flex justify-center">
            <button
              onClick={handleStartEditing}
              className="px-8 py-4 bg-white text-black font-medium text-lg hover:bg-gray-200 transition-all border-2 border-white"
            >
              Start Drawing
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
