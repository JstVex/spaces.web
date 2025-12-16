'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CharacterCanvas } from '@/app/components/drawing/CharacterCanvas';

export default function CreateCharacterPage() {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [characterData, setCharacterData] = useState<string | null>(null);

  const handleSave = (imageData: string) => {
    setCharacterData(imageData);
    // For now, save to localStorage. Later this will go to the backend
    localStorage.setItem('character', imageData);
    setSaved(true);
  };

  const handleContinue = () => {
    router.push('/spaces');
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full">
        <h1 className="text-4xl font-light text-white text-center mb-2">
          Draw Your Character
        </h1>
        <p className="text-white/60 text-center mb-8">
          This will be your avatar in all spaces. Make it unique!
        </p>

        <CharacterCanvas onSave={handleSave} />

        {saved && characterData && (
          <div className="mt-8 flex flex-col items-center gap-4 animate-fade-in">
            <div className="flex items-center gap-2 text-green-400">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Character saved!</span>
            </div>

            {/* Preview */}
            <div className="flex flex-col items-center gap-2">
              <span className="text-white/60 text-sm">Preview</span>
              <div className="w-16 h-16 border-2 border-white/30 overflow-hidden">
                <img
                  src={characterData}
                  alt="Your character"
                  className="w-full h-full object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
              </div>
            </div>

            <button
              onClick={handleContinue}
              className="mt-4 px-8 py-3 bg-white text-black font-medium hover:bg-gray-200 transition-all border-2 border-white"
            >
              Continue to Spaces
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
