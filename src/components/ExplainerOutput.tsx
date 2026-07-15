import React, { useState, useEffect } from 'react';
import { Sparkles, Save, Share2, Volume2, VolumeX, Check, ThumbsUp, ThumbsDown, BookOpen, FileText } from 'lucide-react';
import { ConceptExplanation } from '../types';
import { InteractiveStudyBox } from './InteractiveStudyBox';

interface ExplainerOutputProps {
  explanation: ConceptExplanation | null;
  isLoading: boolean;
  loadingTip: string;
  isSaved: boolean;
  onSave: () => void;
  onRate: (rating: 'up' | 'down') => void;
  userRating: 'up' | 'down' | null;
  themeStyle: any;
  activeAge: number;
  analogyStyle?: string;
}

export function ExplainerOutput({
  explanation,
  isLoading,
  loadingTip,
  isSaved,
  onSave,
  onRate,
  userRating,
  themeStyle,
  activeAge,
  analogyStyle = 'relatable',
}: ExplainerOutputProps) {
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechSynth, setSpeechSynth] = useState<SpeechSynthesis | null>(null);
  const [utterance, setUtterance] = useState<SpeechSynthesisUtterance | null>(null);

  // Advanced TTS configs
  const [speechRate, setSpeechRate] = useState<number>(0.9);
  const [speechPitch, setSpeechPitch] = useState<number>(1.0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');

  // Initialize Speech Synthesis & Load System Voices
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const synth = window.speechSynthesis;
      setSpeechSynth(synth);

      const loadVoices = () => {
        const rawVoices = synth.getVoices();
        // Filter English or standard voices
        const filtered = rawVoices.filter(v => v.lang.toLowerCase().startsWith('en') || v.lang.toLowerCase().startsWith('us'));
        setVoices(filtered.length > 0 ? filtered : rawVoices);
        
        if (filtered.length > 0) {
          const defaultVoice = filtered.find(v => v.name.includes('Google') || v.default) || filtered[0];
          setSelectedVoiceName(prev => prev || defaultVoice.name);
        }
      };

      loadVoices();
      if (synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = loadVoices;
      }
    }

    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Stop reading if concept changes or unmounts Or system settings update
  useEffect(() => {
    if (speechSynth) {
      speechSynth.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    }
  }, [explanation, speechSynth]);

  const handleShare = () => {
    if (!explanation) return;
    const shareText = `📚 SimpliLearn Concept Explainer: ${explanation.topicName}\n\n💡 Core Idea: ${explanation.coreIdea}\n\n✨ Analogy (${explanation.analogyTitle}): ${explanation.analogy}\n\n📝 Summary: ${explanation.summaryText}`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const toggleSpeech = () => {
    if (!explanation || !speechSynth) return;

    if (isPlaying) {
      speechSynth.cancel();
      setIsPlaying(false);
      setIsPaused(false);
    } else {
      const textToRead = `${explanation.topicName}. Subject of ${explanation.subjectName || 'general academic topics'}. 
      The core idea is: ${explanation.coreIdea}. 
      Let's explore an analogy called ${explanation.analogyTitle}: ${explanation.analogy}. 
      Summary: ${explanation.summaryText}. 
      Key takeaways: ${explanation.keyPoints.join('. ')}`;

      const newUtterance = new SpeechSynthesisUtterance(textToRead);
      newUtterance.rate = speechRate;
      newUtterance.pitch = speechPitch;
      
      if (selectedVoiceName) {
        const activeVoice = voices.find(v => v.name === selectedVoiceName);
        if (activeVoice) {
          newUtterance.voice = activeVoice;
        }
      }

      newUtterance.onend = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };
      newUtterance.onerror = () => {
        setIsPlaying(false);
        setIsPaused(false);
      };

      setIsPlaying(true);
      setIsPaused(false);
      speechSynth.speak(newUtterance);
    }
  };

  const handlePauseResume = () => {
    if (!speechSynth) return;
    if (isPaused) {
      speechSynth.resume();
      setIsPaused(false);
    } else if (isPlaying) {
      speechSynth.pause();
      setIsPaused(true);
    }
  };

  // Smart Structure-Matching Skeleton Loaders
  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col space-y-6 overflow-y-auto pr-2">
        {/* Animated Loading Tip Header */}
        <div className="shrink-0 flex items-center justify-between bg-indigo-50/50 border border-indigo-100 p-4 rounded-xl shadow-xs animate-pulse">
          <div className="flex items-center space-x-3.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/25 flex items-center justify-center">
              <span className="text-xs text-indigo-700 font-extrabold animate-spin">⟳</span>
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">SimpliLearn is tailoring explanation cards...</h4>
              <p className="text-[10px] text-indigo-700 font-semibold italic mt-0.5">{loadingTip || "Analyzing study syllabus structures..."}</p>
            </div>
          </div>
          <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-mono font-bold animate-pulse">OPTIMIZING STEM LAYOUT</span>
        </div>

        {/* 1. Subject trace skeleton badge bar */}
        <div className="flex items-center space-x-3 shrink-0 bg-slate-100/40 p-2.5 px-4 rounded-xl border border-slate-200/40 animate-pulse">
          <span className="w-16 h-4 bg-slate-200/80 rounded"></span>
          <span className="w-1 h-3 bg-slate-200/60 rounded"></span>
          <span className="w-48 h-3.5 bg-slate-200/80 rounded"></span>
        </div>

        {/* 2. Top Bento Core Idea + Analogy Skeleton Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 shrink-0">
          {/* Core concept skeleton */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col space-y-4 animate-pulse">
            <div className="flex items-center space-x-2.5">
              <div className="w-2.5 h-6 bg-slate-200 rounded-full"></div>
              <div className="w-24 h-4 bg-slate-200 rounded"></div>
            </div>
            <div className="space-y-3 flex-1">
              <div className="h-3 bg-slate-200 rounded w-full"></div>
              <div className="h-3 bg-slate-200 rounded w-11/12"></div>
              <div className="h-3 bg-slate-200 rounded w-10/12"></div>
              <div className="h-3 bg-slate-200 rounded w-8/12"></div>
            </div>
          </div>

          {/* Analogy skeleton */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col space-y-4 animate-pulse">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-2.5 h-6 bg-slate-200 rounded-full"></div>
                <div className="w-32 h-4 bg-slate-200 rounded"></div>
              </div>
              <div className="w-20 h-7 bg-slate-200 rounded-lg"></div>
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-2.5 flex-1 flex flex-col justify-center">
              <div className="h-3 bg-slate-300 rounded w-1/3"></div>
              <div className="h-3 bg-slate-200/80 rounded w-full"></div>
              <div className="h-3 bg-slate-200/80 rounded w-5/6"></div>
            </div>
          </div>
        </div>

        {/* 3. In a nutshell summary mockup skeleton */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden animate-pulse">
          <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="w-36 h-4 bg-slate-200 rounded"></div>
            <div className="w-16 h-4 bg-slate-200 rounded"></div>
          </div>
          <div className="p-6 lg:p-8 space-y-6">
            <div className="relative pl-5 space-y-2.5">
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-200 rounded-full"></div>
              <div className="h-4 bg-slate-200 rounded w-full"></div>
              <div className="h-4 bg-slate-200 rounded w-11/12"></div>
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            </div>
            <div className="h-px bg-slate-100"></div>

            {/* Takeaways skeleton points */}
            <div className="space-y-4">
              <div className="w-28 h-3.5 bg-slate-200 rounded"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="flex items-start space-x-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="shrink-0 w-6 h-6 bg-slate-200 rounded-lg"></div>
                    <div className="flex-1 space-y-2 pt-1">
                      <div className="h-2.5 bg-slate-200 rounded w-full"></div>
                      <div className="h-2 bg-slate-200 rounded w-5/6"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4. Mini Study Kit Box block skeleton */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center space-y-3.5 animate-pulse">
          <div className="w-48 h-4 bg-slate-200 rounded"></div>
          <div className="flex space-x-2 w-full max-w-sm">
            <div className="flex-1 h-8 bg-slate-200 rounded-lg"></div>
            <div className="flex-1 h-8 bg-slate-200 rounded-lg"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!explanation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4 p-8 text-center bg-slate-50/50 rounded-2xl">
        <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400">
          <Sparkles className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-800">Ready to Learn?</h3>
        <p className="text-sm text-slate-500 max-w-md animate-fade-in">
          Type any study concept (such as "M2 Engineering Maths", "Quantum Physics", "Blockchain") above to translate it instantly into a fun, relatable analogy or a rigorous academic breakdown.
        </p>
      </div>
    );
  }

  const isAcademic = analogyStyle === 'academic' || (explanation.analogyTitle || '').toLowerCase().includes('technical breakdown');

  return (
    <div className="flex-1 flex flex-col space-y-6 overflow-y-auto pr-2 animate-fade-in">
      {/* Fallback Warning / Notification Banner */}
      {explanation._apiFallbackUsed && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl flex items-start space-x-2.5 shadow-xs animate-pulse text-amber-900 dark:text-amber-300">
          <span className="text-base">💡</span>
          <div className="text-[11px] leading-relaxed">
            <span className="font-extrabold uppercase tracking-wide block text-[9px] mb-0.5">Offline Study Assistant Active</span>
            Gemini free-tier quota is currently exhausted. We have successfully prepared deep-dive offline study guides, matching analogies, memory decks, and quizzes so you can keep studying without interruption!
          </div>
        </div>
      )}

      {/* Subject Badge & Active Concept Breadcrumb */}
      <div className="flex flex-wrap items-center gap-3 shrink-0 bg-slate-100/60 p-2.5 px-4 rounded-xl border border-slate-200/40">
        <span className="text-[9px] bg-indigo-600 text-white font-extrabold tracking-widest uppercase px-2.5 py-1 rounded-md shadow-xs shadow-indigo-100">
          {explanation.subjectName || "Multi-Disciplinary"}
        </span>
        <span className="text-xs text-slate-300 font-semibold">/</span>
        <span className="text-xs text-slate-600 font-bold font-sans flex-1">
          Active concept: <span className="text-slate-900 font-extrabold">{explanation.topicName}</span>
        </span>
        {analogyStyle === 'academic' ? (
          <span className="text-[9px] bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300 px-2.5 py-1 rounded-md font-extrabold tracking-wider uppercase shadow-xs">
            🎓 RIGOROUS LITERAL BREAKDOWN
          </span>
        ) : (
          <span className="text-[9px] bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 px-2.5 py-1 rounded-md font-extrabold tracking-wider uppercase shadow-xs">
            🎨 RELATABLE ANALOGY ACTIVE ({analogyStyle})
          </span>
        )}
      </div>

      {/* 🎧 VOICE SYNTHESIS (TTS) STUDIO CONTROLLER */}
      {speechSynth && (
        <section className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4.5 rounded-2xl flex flex-col space-y-4 md:space-y-0 md:flex-row md:items-center md:justify-between shadow-xs">
          {/* TTS Brand with active status */}
          <div className="flex items-center space-x-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              isPlaying && !isPaused ? 'bg-indigo-600 text-white shadow-lg animate-pulse' : 'bg-indigo-50 border border-indigo-100 text-indigo-600 dark:bg-slate-800'
            }`}>
              <Volume2 className="w-4.5 h-4.5" />
            </div>

            <div className="text-left">
              <div className="flex items-center space-x-2">
                <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wide">TTS Voice Studio</h4>
                {/* Visual Audio Equalizer Waves */}
                {isPlaying && !isPaused && (
                  <div className="flex items-end space-x-0.5 h-3 px-1.5 shrink-0">
                    <span className="w-0.5 bg-indigo-500 rounded-xs animate-bounce" style={{ animationDelay: '0.1s', height: '12px' }}></span>
                    <span className="w-0.5 bg-indigo-500 rounded-xs animate-bounce" style={{ animationDelay: '0.3s', height: '8px' }}></span>
                    <span className="w-0.5 bg-indigo-500 rounded-xs animate-bounce" style={{ animationDelay: '0.5s', height: '14px' }}></span>
                    <span className="w-0.5 bg-indigo-500 rounded-xs animate-bounce" style={{ animationDelay: '0.2s', height: '6px' }}></span>
                    <span className="w-0.5 bg-indigo-500 rounded-xs animate-bounce" style={{ animationDelay: '0.4s', height: '10px' }}></span>
                  </div>
                )}
              </div>
              <p className="text-[10px] text-slate-400 font-sans mt-0.5">Auditory helper with adjustable speech speeds</p>
            </div>
          </div>

          {/* Trigger Play Buttons */}
          <div className="flex items-center flex-wrap gap-3">
            {/* Tone Pitch adjusters & Speech Rate Speed adjusters */}
            <div className="flex items-center space-x-4 mr-2 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-800 rounded-xl p-2 px-3">
              {/* Rate slide controls */}
              <div className="flex items-center space-x-2">
                <span className="text-[9px] font-extrabold text-slate-500 uppercase font-mono">Speed: {speechRate.toFixed(1)}x</span>
                <input
                  type="range"
                  min="0.7"
                  max="1.5"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => {
                    const newRate = parseFloat(e.target.value);
                    setSpeechRate(newRate);
                    // If speaking, reset synthesis
                    if (isPlaying) {
                      speechSynth.cancel();
                      setIsPlaying(false);
                      setIsPaused(false);
                    }
                  }}
                  className="w-16 h-1 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600 focus:outline-none"
                  title="Slow down for easier learning or fast forward"
                />
              </div>

              <div className="h-4 w-px bg-slate-200"></div>

              {/* Pitch slide controls */}
              <div className="flex items-center space-x-2">
                <span className="text-[9px] font-extrabold text-slate-500 uppercase font-mono">Pitch: {speechPitch.toFixed(1)}</span>
                <input
                  type="range"
                  min="0.8"
                  max="1.3"
                  step="0.1"
                  value={speechPitch}
                  onChange={(e) => {
                    const newPitch = parseFloat(e.target.value);
                    setSpeechPitch(newPitch);
                    // If speaking, reset synthesis
                    if (isPlaying) {
                      speechSynth.cancel();
                      setIsPlaying(false);
                      setIsPaused(false);
                    }
                  }}
                  className="w-16 h-1 bg-indigo-100 rounded-lg cursor-pointer accent-indigo-600 focus:outline-none"
                  title="Increase pitch for more dramatic child-friendly speech voice"
                />
              </div>
            </div>

            {/* Voices list picker dropdown */}
            {voices.length > 0 && (
              <select
                value={selectedVoiceName}
                onChange={(e) => {
                  setSelectedVoiceName(e.target.value);
                  if (isPlaying) {
                     speechSynth.cancel();
                     setIsPlaying(false);
                     setIsPaused(false);
                  }
                }}
                className="text-[10px] font-bold p-1.5 px-2 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none text-slate-700"
                title="Select preferred voice accent profile"
              >
                {voices.map((v, i) => (
                  <option key={i} value={v.name}>
                    {v.name.replace('Microsoft', '').replace('Google', '').trim()} ({v.lang})
                  </option>
                ))}
              </select>
            )}

            {/* Speech operations */}
            <div className="flex items-center space-x-1.5">
              {isPlaying && (
                <button
                  onClick={handlePauseResume}
                  className={`p-2 rounded-xl border text-[11px] font-semibold flex items-center space-x-0.5 cursor-pointer transition-colors ${
                    isPaused 
                      ? 'bg-amber-100 border-amber-300 text-amber-800 hover:bg-amber-200' 
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'
                  }`}
                  title={isPaused ? "Resume speaking" : "Pause speaking"}
                >
                  <span>{isPaused ? "Resume" : "Pause"}</span>
                </button>
              )}

              <button
                onClick={toggleSpeech}
                className={`p-2 px-3.5 rounded-xl border transition-all flex items-center space-x-1.5 text-[11px] font-bold cursor-pointer ${
                  isPlaying 
                    ? "bg-red-600 hover:bg-red-700 text-white border-transparent" 
                    : "bg-indigo-600 hover:bg-indigo-700 text-white border-transparent"
                }`}
              >
                {isPlaying ? (
                  <>
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>Stop Reader</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Aloud</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Top Section: Simple Terms and Analogies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 shrink-0">
        
        {/* Core Idea Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col">
          <div className="flex items-center space-x-2.5 mb-4">
            <div className={`w-2.5 h-6 ${isAcademic ? 'bg-sky-500 shadow-sm shadow-sky-200' : 'bg-blue-500 shadow-sm shadow-blue-200'} rounded-full`}></div>
            <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs font-display">
              {isAcademic ? '#### THE CORE IDEA' : 'The Core Idea'}
            </h3>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed flex-1 font-sans">
            {explanation.coreIdea}
          </p>
        </div>

        {/* Fun Analogy / Technical Breakdown Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-slate-300 transition-all flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2.5">
              <div className={`w-2.5 h-6 ${isAcademic ? 'bg-sky-500 shadow-sm shadow-sky-200' : 'bg-amber-500 shadow-sm shadow-amber-200'} rounded-full`}></div>
              <h3 className="font-bold text-slate-800 uppercase tracking-wider text-xs font-display">
                {isAcademic ? '#### TECHNICAL BREAKDOWN' : 'The Magic Analogy'}
              </h3>
            </div>
          </div>
          <div className={`flex-1 ${isAcademic ? 'bg-sky-50/50 border-sky-100/70' : 'bg-amber-50/50 border-amber-100/70'} border rounded-xl p-4 flex flex-col justify-center`}>
            <h4 className={`text-xs font-bold ${isAcademic ? 'text-sky-800' : 'text-amber-800'} mb-1.5 uppercase tracking-wide flex items-center gap-1.5`}>
              {isAcademic ? <BookOpen className="w-3.5 h-3.5" /> : null}
              {explanation.analogyTitle}
            </h4>
            <p className={`${isAcademic ? 'text-slate-700' : 'text-amber-900/90 italic'} text-sm leading-relaxed font-sans`}>
              {isAcademic ? explanation.analogy : `"${explanation.analogy}"`}
            </p>
          </div>
        </div>
      </div>

      {/* Middle Section: Summary Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col overflow-hidden hover:border-slate-300 transition-all">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-slate-700 uppercase tracking-wider text-xs font-display">
            {isAcademic ? '#### SUMMARY: IN A NUTSHELL' : 'Summary: In a Nutshell'}
          </h3>
          <span className="text-[10px] bg-slate-200/80 text-slate-600 px-2 py-0.5 rounded font-mono font-medium">AI VERIFIED</span>
        </div>
        <div className="p-6 lg:p-8 flex flex-col space-y-6">
          
          {/* Main 3 to 8 sentence summary blocks */}
          <div className="relative">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-100 rounded-full"></div>
            <p className={`text-base text-slate-700 leading-relaxed font-sans pl-5 ${isAcademic ? '' : 'italic'}`}>
              {isAcademic ? explanation.summaryText : `"${explanation.summaryText}"`}
            </p>
          </div>

          <div className="h-px bg-slate-100"></div>

          {/* Key Bullet Breakdowns */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">
              {isAcademic ? '#### KEY TAKEAWAYS' : 'Key Takeaways'}
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {explanation.keyPoints.map((point, index) => (
                <div key={index} className="flex items-start space-x-3 bg-slate-50/70 p-3 rounded-xl border border-slate-100/50 hover:bg-slate-50 hover:border-slate-200 transition-all">
                  <div className="shrink-0 w-6 h-6 bg-indigo-50 border border-indigo-100 rounded-lg flex items-center justify-center font-bold text-xs text-indigo-600 font-display">
                    {index + 1}
                  </div>
                  <p className="text-slate-600 text-xs leading-normal font-sans">
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Interactive AI Quizzes & Flashcards Learning Kit Box */}
      <InteractiveStudyBox 
        topicName={explanation.topicName} 
        summaryText={explanation.summaryText} 
        themeStyle={themeStyle} 
        activeAge={activeAge} 
      />

      {/* Footer controls: Save, Share, Rating states */}
      <div className="shrink-0 flex items-center justify-between py-3">
        <div className="flex space-x-2.5">
          <button
            onClick={onSave}
            disabled={isSaved}
            className={`px-4 py-2.5 text-xs font-bold rounded-lg shadow-xs flex items-center space-x-2 transition-all cursor-pointer ${
              isSaved
                ? "bg-emerald-50 border border-emerald-200 text-emerald-700"
                : "bg-slate-900 hover:bg-slate-800 text-white"
            }`}
          >
            {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isSaved ? "Saved to Notebook" : "Save to Notebook"}</span>
          </button>

          <button
            onClick={handleShare}
            className={`px-4 py-2.5 border border-slate-300 hover:bg-slate-50 text-slate-600 text-xs font-bold rounded-lg transition-all flex items-center space-x-2 cursor-pointer`}
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied Shareable Info!" : "Share Explainer"}</span>
          </button>
        </div>

        <div className="flex items-center space-x-3.5">
          <span className="text-xs font-medium text-slate-400">Did this help?</span>
          <div className="flex space-x-1.5">
            <button
              onClick={() => onRate('up')}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                userRating === 'up'
                  ? "bg-green-100 border-green-300 text-green-700 animate-pulse"
                  : "bg-green-50 border-green-200 text-green-600 hover:bg-green-100"
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => onRate('down')}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                userRating === 'down'
                  ? "bg-red-100 border-red-300 text-red-700 animate-pulse"
                  : "bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
              }`}
            >
              <ThumbsDown className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
