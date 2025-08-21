
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { findVerse } from './services/geminiService';
import type { QuranVerse } from './types';
import ResultCard from './components/ResultCard';
import Loader from './components/Loader';
import { MicIcon, SearchIcon, StopCircleIcon, BookOpenIcon } from './components/Icons';

// Manually define types for the Web Speech API to resolve TypeScript error.
// These interfaces are based on the Web Speech API specification.
interface SpeechRecognitionAlternative {
  readonly transcript: string;
}

interface SpeechRecognitionResult {
  readonly [index: number]: SpeechRecognitionAlternative;
  readonly length: number;
}

interface SpeechRecognitionResultList {
  readonly [index: number]: SpeechRecognitionResult;
  readonly length: number;
}

interface SpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

interface SpeechRecognition {
  continuous: boolean;
  lang: string;
  interimResults: boolean;
  start(): void;
  stop(): void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

// Check for SpeechRecognition API
const SpeechRecognitionAPI = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const isSpeechRecognitionSupported = !!SpeechRecognitionAPI;

const App: React.FC = () => {
  const [userInput, setUserInput] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<QuranVerse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const recognition = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    if (!isSpeechRecognitionSupported) {
      console.warn("Speech recognition not supported by this browser.");
      return;
    }
    
    const rec: SpeechRecognition = new SpeechRecognitionAPI();
    rec.continuous = false;
    rec.lang = 'ar-SA'; // Set to Arabic for better recognition of Quranic verses
    rec.interimResults = false;

    rec.onstart = () => {
      setIsListening(true);
      setError(null);
      setResult(null);
    };

    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setUserInput(transcript);
      handleSearch(transcript); // Automatically search after speech
    };

    rec.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setError(`Speech recognition error: ${event.error}`);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognition.current = rec;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  const handleListen = () => {
    if (isListening) {
      recognition.current?.stop();
    } else {
      recognition.current?.start();
    }
  };

  const handleSearch = useCallback(async (textToSearch: string) => {
    if (!textToSearch.trim()) {
        setError("Please enter a verse to search.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const verseData = await findVerse(textToSearch);
      setResult(verseData);
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch(userInput);
  };
  
  const renderMicButton = () => {
    if (!isSpeechRecognitionSupported) {
        return null;
    }
    return (
        <button
            type="button"
            onClick={handleListen}
            aria-label={isListening ? 'Stop voice recognition' : 'Start voice recognition'}
            className={`w-full max-w-sm flex items-center justify-center gap-3 px-6 py-4 rounded-full text-lg font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 ${
            isListening 
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/30 ring-red-500' 
                : 'bg-teal-600 hover:bg-teal-700 text-white shadow-lg shadow-teal-500/30 ring-teal-500'
            }`}
        >
            {isListening ? (
                <>
                    <StopCircleIcon className="w-6 h-6 animate-pulse" />
                    <span>Listening...</span>
                </>
            ) : (
                <>
                    <MicIcon className="w-6 h-6" />
                    <span>Listen with Microphone</span>
                </>
            )}
        </button>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4 relative overflow-hidden">
        {/* Background decorative pattern */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/islamic-style.png')] opacity-5"></div>
        <div className="absolute top-0 left-0 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
        
        <main className="z-10 w-full max-w-3xl flex flex-col items-center space-y-8">
            <header className="text-center">
                <h1 className="text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-teal-300 to-indigo-400">
                    Quran Verse Finder
                </h1>
                <p className="mt-4 text-lg text-gray-400">
                    Speak or type a piece of a verse, and find its place in the Holy Quran.
                </p>
            </header>

            <div className="w-full max-w-xl space-y-6">
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2 p-2 bg-gray-800/50 border border-gray-700 rounded-full shadow-lg">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        placeholder="e.g., 'In the name of Allah...'"
                        className="flex-grow bg-transparent text-white px-5 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-teal-500"
                        disabled={isLoading}
                        aria-label="Type a verse to search"
                    />
                    <button 
                        type="submit" 
                        disabled={isLoading || !userInput}
                        className="flex items-center justify-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors"
                        aria-label="Submit search"
                    >
                       <SearchIcon className="w-5 h-5"/>
                       <span className="font-semibold">Search</span>
                    </button>
                </form>

                <div className="flex items-center justify-center gap-4">
                    <hr className="w-full border-gray-700" />
                    <span className="text-gray-500 font-semibold">OR</span>
                    <hr className="w-full border-gray-700" />
                </div>
                
                <div className="flex justify-center items-center">
                    {renderMicButton()}
                </div>
                {!isSpeechRecognitionSupported && (
                    <p className="text-center text-gray-500 text-sm">
                        Speech input is not supported on your browser.
                    </p>
                )}
            </div>

            <div className="w-full min-h-[400px] flex items-center justify-center">
                {isLoading && <Loader />}
                {error && <p className="text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</p>}
                {result && <ResultCard result={result} />}
                {!isLoading && !error && !result && (
                    <div className="text-center text-gray-500">
                        <BookOpenIcon className="w-16 h-16 mx-auto mb-4 opacity-30" />
                        <p>Your search results will appear here.</p>
                    </div>
                )}
            </div>
        </main>
    </div>
  );
};

export default App;
