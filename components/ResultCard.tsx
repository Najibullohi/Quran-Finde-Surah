import type React from 'react';
import type { QuranVerse } from '../types';
import { BookOpenIcon, AlertTriangleIcon, ShareIcon } from './Icons';

interface ResultCardProps {
  result: QuranVerse;
}

const ResultCard: React.FC<ResultCardProps> = ({ result }) => {
  if (!result.is_quran_verse) {
    return (
      <div className="w-full max-w-2xl p-6 bg-yellow-900/50 border border-yellow-700 rounded-2xl shadow-lg text-center">
        <div className="flex flex-col items-center text-yellow-300">
          <AlertTriangleIcon className="w-12 h-12 mb-4" />
          <h3 className="text-xl font-bold mb-2">Not Found</h3>
          <p className="text-yellow-200">{result.explanation || "The provided phrase could not be identified as a verse from the Quran."}</p>
        </div>
      </div>
    );
  }

  const handleShare = async () => {
    const shareData = {
      title: `Quran Verse: ${result.surah_name} ${result.surah_number}:${result.ayah_number}`,
      text: `Surah ${result.surah_name} (${result.surah_number}:${result.ayah_number})\n\n${result.verse_text_arabic}\n\nTranslation: "${result.verse_text_translation}"\n\n- Found with Quran Verse Finder`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        alert('Share feature is not supported in your browser.');
      }
    } catch (error) {
      console.error('Error sharing the verse:', error);
    }
  };

  return (
    <div className="w-full max-w-2xl bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl shadow-lg transform transition-all duration-500 ease-in-out animate-fade-in overflow-hidden">
      <div className="p-6">
        <div className="flex items-center justify-between pb-4 border-b border-gray-700">
          <div className="flex items-center space-x-3 text-teal-300">
            <BookOpenIcon className="w-8 h-8"/>
            <h2 className="text-2xl font-bold">{result.surah_name}</h2>
          </div>
          <div className="text-right">
            <p className="text-lg font-semibold text-gray-200">Surah {result.surah_number}</p>
            <p className="text-md text-gray-400">Ayah {result.ayah_number}</p>
          </div>
        </div>
        
        <div className="py-6 text-right">
          <p className="font-arabic text-4xl leading-relaxed text-white" dir="rtl">
            {result.verse_text_arabic}
          </p>
        </div>
        
        <div className="pt-6 border-t border-gray-700 space-y-4">
          <div>
              <h4 className="text-lg font-semibold text-teal-400 mb-2">Translation</h4>
              <p className="text-gray-300 italic">"{result.verse_text_translation}"</p>
          </div>
          <div>
              <h4 className="text-lg font-semibold text-teal-400 mb-2">Explanation</h4>
              <p className="text-gray-400">{result.explanation}</p>
          </div>
        </div>
      </div>

      {navigator.share && (
        <div className="p-4 bg-gray-900/30 border-t border-gray-700">
          <button
            onClick={handleShare}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-teal-300 bg-teal-900/50 rounded-lg hover:bg-teal-900 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-teal-500"
            aria-label="Share this verse"
          >
            <ShareIcon className="w-5 h-5" />
            <span>Share Verse</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ResultCard;
