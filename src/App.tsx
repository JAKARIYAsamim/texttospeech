/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Pause, 
  Download, 
  Settings2, 
  Sparkles, 
  ChevronDown,
  Loader2,
  Trash2,
  Volume2,
  Mic
} from 'lucide-react';
import { cn } from './lib/utils';
import { Voice, VoiceSettings } from './types';

export default function App() {
  const [text, setText] = useState('');
  const [voices, setVoices] = useState<Voice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [isLoadingVoices, setIsLoadingVoices] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState<VoiceSettings>({
    stability: 0.5,
    similarity_boost: 0.75,
    style: 0,
    use_speaker_boost: true
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const expressions = [
    { label: 'Short Pause', value: '... ', icon: '⏱️' },
    { label: 'Long Pause', value: ' — ', icon: '⏳' },
    { label: 'Emphasis', value: '!', icon: '✨' },
    { label: 'Whisper', value: '(whispering) ', icon: '🤫' },
    { label: 'Happy', value: '[happy] ', icon: '😊' },
    { label: 'Serious', value: '[serious] ', icon: '😐' },
    { label: 'New Line', value: '\n', icon: '⏎' },
  ];

  const insertExpression = (expression: string) => {
    if (!textareaRef.current) return;

    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const currentText = text;
    const newText = currentText.substring(0, start) + expression + currentText.substring(end);
    
    setText(newText);
    
    // Reset focus and cursor position after state update
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        const newPos = start + expression.length;
        textareaRef.current.setSelectionRange(newPos, newPos);
      }
    }, 0);
  };

  useEffect(() => {
    fetchVoices();
  }, []);

  const fetchVoices = async () => {
    try {
      const res = await fetch('/api/voices');
      const data = await res.json();
      if (data.error) {
        setError(data.error);
        return;
      }
      if (data.voices) {
        setVoices(data.voices);
        if (data.voices.length > 0) {
          setSelectedVoice(data.voices[0].voice_id);
        }
      }
    } catch (error) {
      console.error('Failed to fetch voices', error);
      setError('Failed to connect to the server. Please ensure the dev server is running.');
    } finally {
      setIsLoadingVoices(false);
    }
  };

  const handleGenerate = async () => {
    if (!text || !selectedVoice) return;

    setIsGenerating(true);
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voiceId: selectedVoice,
          settings
        })
      });

      if (!response.ok) throw new Error('Generation failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setAudioUrl(url);
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 5000);
      
      if (audioRef.current) {
        audioRef.current.src = url;
        audioRef.current.play();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error generating speech:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const downloadAudio = () => {
    if (!audioUrl) return;
    const a = document.createElement('a');
    a.href = audioUrl;
    a.download = `vox-aura-${Date.now()}.mp3`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 selection:bg-white selection:text-black relative overflow-hidden">
      {/* 3D Background Elements */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="floating-orb w-[600px] h-[600px] bg-blue-600/20 top-[-10%] left-[-10%] animate-float-3d" />
        <div className="floating-orb w-[500px] h-[500px] bg-purple-600/10 bottom-[-10%] right-[-10%] animate-float-3d" style={{ animationDelay: '-5s' }} />
      </div>

      {/* Navigation */}
      <header className="fixed top-0 left-0 right-0 p-8 flex justify-between items-center z-50">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-2"
        >
          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-lg">
            <Sparkles className="w-5 h-5 text-black" />
          </div>
          <span className="font-bold text-lg tracking-tight">VoxAura</span>
        </motion.div>
        
        <motion.nav 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="apple-glass px-6 py-2 rounded-full hidden md:flex gap-8 text-[13px] font-medium text-white/50"
        >
          <a href="#studio" className="hover:text-white transition-colors">Studio</a>
          <a href="#voices" className="hover:text-white transition-colors">Voices</a>
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
        </motion.nav>

        <motion.button 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => document.getElementById('studio')?.scrollIntoView()}
          className="apple-button px-5 py-2 text-[13px]"
        >
          Get Started
        </motion.button>
      </header>

      {/* Main Studio */}
      <main id="studio" className="w-full max-w-4xl flex flex-col gap-16 z-10 mt-20">
        <div className="text-center space-y-6">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="text-6xl md:text-8xl font-bold tracking-tighter gradient-text"
          >
            Voice Generation. <br />
            Perfected.
          </motion.h1>
          {error ? (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-red-400 text-sm font-bold bg-red-400/10 py-2 px-6 rounded-full border border-red-400/20 backdrop-blur-md inline-block"
            >
              {error}
            </motion.p>
          ) : (
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-secondary text-xl font-medium max-w-xl mx-auto"
            >
              Studio-quality AI speech for the next generation of creators.
            </motion.p>
          )}
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="premium-3d-card p-10 md:p-16 space-y-10 relative group"
        >
          {/* Text Input */}
          <div className="space-y-6 depth-layer">
            <div className="flex justify-between items-center">
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold uppercase tracking-[0.2em] text-secondary">Input Script</label>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-medium text-white/20 bg-white/5 px-2 py-0.5 rounded-md">
                    {text.length.toLocaleString()} characters
                  </span>
                  <span className="text-[10px] font-medium text-blue-400/40 bg-blue-400/5 px-2 py-0.5 rounded-md border border-blue-400/10">
                    Est. Cost: ${(text.length * 0.0001).toFixed(4)}
                  </span>
                </div>
              </div>
              {text.length > 0 && (
                <button onClick={() => setText('')} className="text-secondary hover:text-white transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Expressions Toolbar */}
            <div className="flex flex-wrap gap-2 py-2">
              {expressions.map((exp) => (
                <button
                  key={exp.value}
                  onClick={() => insertExpression(exp.value)}
                  className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] font-medium text-white/60 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all flex items-center gap-2"
                  title={`Insert ${exp.label}`}
                >
                  <span>{exp.icon}</span>
                  <span>{exp.label}</span>
                </button>
              ))}
            </div>

            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Start typing your script here..."
              className="w-full bg-transparent border-none focus:ring-0 text-3xl md:text-4xl font-medium placeholder:text-white/5 min-h-[200px] resize-none leading-tight tracking-tight"
            />
          </div>

          {/* Controls */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 pt-10 border-t border-white/5 depth-layer">
            <div className="flex items-center gap-5 w-full md:w-auto">
              <div className="relative flex-1 md:flex-none">
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="w-full md:w-[240px] appearance-none apple-input px-6 py-4 text-sm font-semibold focus:outline-none cursor-pointer pr-12"
                >
                  {isLoadingVoices ? (
                    <option>Loading voices...</option>
                  ) : (
                    voices.map((v) => (
                      <option key={v.voice_id} value={v.voice_id} className="bg-black">
                        {v.name}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary pointer-events-none" />
              </div>

              <button 
                onClick={() => setShowSettings(!showSettings)}
                className={cn(
                  "p-4 rounded-2xl border transition-all",
                  showSettings ? "bg-white/10 border-white/20 text-white" : "bg-white/5 border-white/10 text-secondary hover:text-white"
                )}
              >
                <Settings2 className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-5 w-full md:w-auto">
              <AnimatePresence>
                {isSuccess && (
                  <motion.span 
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest"
                  >
                    Ready to download
                  </motion.span>
                )}
              </AnimatePresence>

              {audioUrl && (
                <div className="flex gap-3">
                  <button 
                    onClick={togglePlay}
                    className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all hover:scale-105"
                  >
                    {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  </button>
                  <button 
                    onClick={downloadAudio}
                    className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition-all hover:scale-105"
                  >
                    <Download className="w-6 h-6" />
                  </button>
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={isGenerating || !text || !selectedVoice}
                className="apple-button flex-1 md:flex-none px-10 py-4 flex items-center justify-center gap-3 disabled:opacity-50 h-14"
              >
                {isGenerating ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <>
                    Generate
                    <Volume2 className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Settings Panel */}
          <AnimatePresence>
            {showSettings && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-10 border-t border-white/5 depth-layer">
                  <div className="space-y-5">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-secondary">
                      <span>Stability</span>
                      <span className="text-white">{Math.round(settings.stability * 100)}%</span>
                    </div>
                    <input 
                      type="range" min="0" max="1" step="0.01"
                      value={settings.stability}
                      onChange={(e) => setSettings({...settings, stability: parseFloat(e.target.value)})}
                      className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                    />
                  </div>
                  <div className="space-y-5">
                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-[0.2em] text-secondary">
                      <span>Similarity</span>
                      <span className="text-white">{Math.round(settings.similarity_boost * 100)}%</span>
                    </div>
                    <input 
                      type="range" min="0" max="1" step="0.01"
                      value={settings.similarity_boost}
                      onChange={(e) => setSettings({...settings, similarity_boost: parseFloat(e.target.value)})}
                      className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Features Grid */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { icon: Mic, title: "Natural Audio", desc: "Neural synthesis that captures human emotion." },
            { icon: Volume2, title: "High Fidelity", desc: "Studio-grade output for professional use." },
            { icon: Sparkles, title: "Instant Render", desc: "Generate speech in real-time with zero lag." }
          ].map((feature, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="premium-3d-card p-8 flex flex-col gap-4 hover:bg-white/5 transition-colors"
            >
              <feature.icon className="w-8 h-8 text-white" />
              <h4 className="font-bold text-lg">{feature.title}</h4>
              <p className="text-secondary text-sm leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Voices Section */}
        <section id="voices" className="space-y-8 pt-20">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Available Voices</h2>
            <p className="text-secondary">Choose from our diverse library of AI voices.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {isLoadingVoices ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="apple-glass h-24 rounded-2xl animate-pulse" />
              ))
            ) : (
              voices.map((v) => (
                <button
                  key={v.voice_id}
                  onClick={() => {
                    setSelectedVoice(v.voice_id);
                    document.getElementById('studio')?.scrollIntoView();
                  }}
                  className={cn(
                    "apple-glass p-4 rounded-2xl text-left transition-all hover:scale-105",
                    selectedVoice === v.voice_id ? "border-white/40 bg-white/10" : "hover:bg-white/5"
                  )}
                >
                  <div className="font-bold text-sm">{v.name}</div>
                  <div className="text-[10px] text-secondary uppercase tracking-widest mt-1">{v.category || 'Neural'}</div>
                </button>
              ))
            )}
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="space-y-8 pt-20">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold tracking-tight">Simple Pricing</h2>
            <p className="text-secondary">Pay only for what you generate.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Starter", price: "Free", desc: "Perfect for trying out VoxAura.", features: ["10,000 characters/mo", "Standard voices", "Basic support"] },
              { name: "Creator", price: "$19", desc: "For serious content creators.", features: ["100,000 characters/mo", "Premium voices", "Priority support"], featured: true },
              { name: "Pro", price: "$99", desc: "For professional studios.", features: ["1,000,000 characters/mo", "All voices", "API Access"] }
            ].map((plan, i) => (
              <div 
                key={i} 
                className={cn(
                  "premium-3d-card p-8 flex flex-col gap-6",
                  plan.featured && "border-white/20 bg-white/[0.02]"
                )}
              >
                <div className="space-y-1">
                  <h3 className="font-bold text-xl">{plan.name}</h3>
                  <div className="text-3xl font-bold">{plan.price}<span className="text-sm font-normal text-secondary">/mo</span></div>
                </div>
                <p className="text-secondary text-sm">{plan.desc}</p>
                <ul className="space-y-3">
                  {plan.features.map((f, j) => (
                    <li key={j} className="text-sm flex items-center gap-2">
                      <div className="w-1 h-1 bg-white rounded-full" />
                      {f}
                    </li>
                  ))}
                </ul>
                <button className={cn(
                  "w-full py-3 rounded-xl font-bold text-sm transition-all",
                  plan.featured ? "bg-white text-black hover:bg-white/90" : "bg-white/5 border border-white/10 hover:bg-white/10"
                )}>
                  Choose Plan
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Audio Element */}
      <audio 
        ref={audioRef} 
        onEnded={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />

      <footer className="mt-24 pb-12 text-secondary text-[13px] font-medium tracking-wide">
        &copy; 2024 VoxAura Studio. Built for the future of sound.
      </footer>
    </div>
  );
}
