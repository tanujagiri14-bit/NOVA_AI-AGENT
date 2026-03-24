"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Send, Loader2 } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { useSpeech } from "@/utils/useSpeech";

interface Message {
  role: 'user' | 'assistant';
  content: string;
  parsed?: {
    reply?: string;
    emotion?: string;
    botTone?: string;
    actionIcon?: string;
  };
}

export default function VoiceInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [inputText, setInputText] = useState("");
  const [lang, setLang] = useState('en-US');
  const chatRef = useRef<HTMLDivElement>(null);

  const handleSpeechResult = (text: string) => {
    handleSendMessage(text);
  };

  const { isListening, error, startListening, stopListening, speak } = useSpeech({
    onSpeechResult: handleSpeechResult,
    language: lang,
  });

  const handleSendMessage = async (text?: string) => {
    const messageText = text || inputText;
    if (!messageText.trim()) return;

    const newMessages = [...messages, { role: 'user' as const, content: messageText }];
    setMessages(newMessages);
    setInputText("");
    setIsThinking(true);

    try {
      // Strip 'parsed' property before sending to API
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await axios.post('/api/chat', { messages: apiMessages });
      const aiReply = response.data.choices[0].message.content;
      
      let parsed = undefined;
      let speechText = aiReply;
      let pitch = 1;
      let rate = 1;
      
      try {
        parsed = JSON.parse(aiReply);
        speechText = parsed.reply || aiReply;
        if (parsed.botTone === 'calm') { pitch = 0.8; rate = 0.9; }
        else if (parsed.botTone === 'cheerful') { pitch = 1.2; rate = 1.1; }
        else if (parsed.botTone === 'empathetic') { pitch = 0.9; rate = 0.85; }
        else if (parsed.botTone === 'professional') { pitch = 1.0; rate = 1.0; }
      } catch (e) {
        // Fallback for non-JSON
      }
      
      setMessages(prev => [...prev, { role: 'assistant', content: aiReply, parsed }]);
      
      setIsThinking(false);
      setIsSpeaking(true);
      speak(speechText, lang, pitch, rate);
      
      setTimeout(() => setIsSpeaking(false), speechText.length * 50); 
    } catch (err) {
      console.error(err);
      setIsThinking(false);
    }
  };

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  return (
    <div className="flex-1 h-full flex flex-col items-center relative py-6 px-4">
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-30">
        <svg width="100%" height="100%">
          <pattern id="pattern-circles" x="0" y="0" width="100" height="100" patternUnits="userSpaceOnUse">
            <circle cx="50" cy="50" r="1" fill="#fff" opacity="0.3"></circle>
          </pattern>
          <rect x="0" y="0" width="100%" height="100%" fill="url(#pattern-circles)"></rect>
          <line x1="20%" y1="30%" x2="50%" y2="50%" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
          <line x1="50%" y1="50%" x2="70%" y2="20%" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
        </svg>
      </div>

      <div className="z-10 w-full max-w-4xl flex flex-col h-full bg-white/5 border border-white/5 backdrop-blur-md rounded-3xl p-6 shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="flex gap-2 bg-black/40 p-1 rounded-full border border-white/10">
            {[
              { code: 'en-US', label: 'EN' },
              { code: 'hi-IN', label: 'HI' },
              { code: 'mr-IN', label: 'MR' }
            ].map((l) => (
              <button 
                key={l.code}
                onClick={() => setLang(l.code)}
                className={`px-6 py-1.5 rounded-full text-xs font-bold transition-all ${
                  lang === l.code ? 'bg-blue-600 text-white neon-glow' : 'text-slate-400 hover:text-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div ref={chatRef} className="flex-1 overflow-y-auto mb-6 pr-4 space-y-4 scroll-smooth">
          <AnimatePresence>
            {messages.length === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col items-center justify-center text-slate-500 font-medium">
                <Mic size={48} className="text-slate-700 mb-4" />
                "Hello, I am Nova. What can I help you with today?"
              </motion.div>
            )}
            
            {messages.map((m, i) => {
              const displayContent = m.parsed?.reply || m.content;
              const actionIcon = m.parsed?.actionIcon;
              const emotionInfo = m.parsed?.emotion ? `Detected: ${m.parsed.emotion} | Tone: ${m.parsed.botTone}` : null;
              
              return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                layout
                className={`max-w-[80%] p-4 rounded-2xl border backdrop-blur-sm ${
                  m.role === 'user' 
                    ? "bg-blue-900/20 border-blue-500/30 text-blue-100 ml-auto shadow-[0_0_15px_rgba(0,100,255,0.1)]" 
                    : "bg-purple-900/20 border-purple-500/30 text-purple-100 mr-auto shadow-[0_0_15px_rgba(138,43,226,0.1)]"
                }`}
              >
                <div className="flex items-center gap-3 mb-1">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    m.role === 'user' ? "bg-blue-500 text-white" : "bg-purple-500 text-white"
                  }`}>
                    {m.role === 'user' ? "U" : "N"}
                  </div>
                  <span className="text-xs opacity-50 uppercase tracking-wider">{m.role}</span>
                </div>
                <p className="pl-9 leading-relaxed text-sm md:text-base">{displayContent}</p>
                {actionIcon && (
                  <div className="pl-9 mt-3 text-sm flex items-center gap-2 text-cyan-400 font-semibold bg-cyan-900/20 p-2 rounded-lg border border-cyan-500/30 inline-block">
                    <span>{actionIcon}</span> Action Execution Complete
                  </div>
                )}
                {emotionInfo && m.role === 'assistant' && (
                  <div className="pl-9 mt-2 text-[10px] text-purple-300/50 uppercase tracking-widest font-semibold">
                    {emotionInfo}
                  </div>
                )}
              </motion.div>
            )})}
            
            {isThinking && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-purple-900/10 border-purple-500/20 text-purple-200 mr-auto p-4 rounded-2xl backdrop-blur-sm max-w-[80%] flex items-center gap-3"
              >
                <Loader2 size={16} className="animate-spin text-purple-400" />
                <span className="text-sm">Nova is thinking...</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="relative">
          <div className="absolute -top-10 left-0 w-full flex justify-center">
             <motion.div 
               animate={isListening || isSpeaking ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
               className="glass-panel px-4 py-1.5 rounded-full flex items-center gap-2"
             >
               <Mic size={14} className={isListening ? "text-cyan-400" : (isSpeaking ? "text-purple-400" : "text-slate-500")} />
               <span className="text-xs font-semibold tracking-wide text-slate-300">
                 {isListening ? "Nova is listening..." : (isSpeaking ? "Nova is speaking..." : "")}
               </span>
               {(isListening || isSpeaking) && (
                  <div className="flex gap-1 ml-2">
                    {[0, 1, 2].map(i => (
                      <motion.div 
                        key={i}
                        animate={{ y: [0, -4, 0] }}
                        transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.2 }}
                        className={`w-1 h-1 rounded-full ${isListening ? "bg-cyan-400" : "bg-purple-400"}`}
                      />
                    ))}
                  </div>
                )}
             </motion.div>
          </div>

          <div className="flex items-center gap-4 bg-black/40 border border-white/10 rounded-full p-2 pl-6">
            <input 
              type="text" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Type a message or tap mic..."
              className="flex-1 bg-transparent border-none outline-none text-white text-sm placeholder:text-slate-500"
            />
            
            <button 
              onClick={() => handleSendMessage()}
              className="p-3 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-full transition-colors hidden sm:block"
            >
              <Send size={18} />
            </button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={isListening ? stopListening : startListening}
              className={`p-4 rounded-full flex items-center justify-center transition-all duration-300 ${
                isListening ? "bg-blue-600 neon-glow" : "bg-white/5 hover:bg-white/10"
              }`}
            >
              {isListening ? (
                <Mic size={24} className="text-white" />
              ) : (
                <MicOff size={24} className="text-slate-400 hover:text-white transition-colors" />
              )}
            </motion.button>
          </div>
          {error && <p className="text-red-400 text-xs text-center mt-3">{error}</p>}
        </div>
      </div>
    </div>
  );
}
