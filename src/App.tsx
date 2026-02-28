import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  MessageSquare, 
  Trophy, 
  Settings, 
  ChevronRight, 
  Play, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  Send,
  RotateCcw,
  Volume2,
  Languages
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { 
  getGrammarCorrection, 
  generateVocabulary, 
  getChatResponse,
  generateScenario,
  type VocabularyWord,
  type Correction
} from './services/geminiService';

// --- Types ---
type View = 'dashboard' | 'lesson' | 'chat' | 'vocabulary' | 'bridge' | 'scenarios';

interface Lesson {
  id: string;
  title: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  completed: boolean;
}

interface Language {
  code: string;
  name: string;
  flag: string;
}

// --- Mock Data ---
const MOCK_LESSONS: Lesson[] = [
  { id: '1', title: 'Daily Greetings', description: 'Learn how to greet people in different situations.', level: 'Beginner', duration: '10 min', completed: true },
  { id: '2', title: 'Ordering Food', description: 'Essential phrases for dining out at restaurants.', level: 'Beginner', duration: '15 min', completed: false },
  { id: '3', title: 'Workplace Etiquette', description: 'Professional communication in an office setting.', level: 'Intermediate', duration: '20 min', completed: false },
  { id: '4', title: 'Expressing Opinions', description: 'How to agree or disagree politely in debates.', level: 'Intermediate', duration: '25 min', completed: false },
  { id: '5', title: 'Advanced Idioms', description: 'Master common English idioms and metaphors.', level: 'Advanced', duration: '30 min', completed: false },
];

const LANGUAGES: Language[] = [
  { code: 'Hindi', name: 'Hindi', flag: '🇮🇳' },
  { code: 'English', name: 'English', flag: '🇺🇸' },
  { code: 'Spanish', name: 'Spanish', flag: '🇪🇸' },
  { code: 'French', name: 'French', flag: '🇫🇷' },
  { code: 'German', name: 'German', flag: '🇩🇪' },
];

// --- Components ---

const Sidebar = ({ currentView, setView, sourceLang, targetLang, setSourceLang, setTargetLang }: { 
  currentView: View, 
  setView: (v: View) => void,
  sourceLang: string,
  targetLang: string,
  setSourceLang: (s: string) => void,
  setTargetLang: (t: string) => void
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BookOpen },
    { id: 'chat', label: 'AI Tutor', icon: MessageSquare },
    { id: 'bridge', label: 'Language Bridge', icon: Sparkles },
    { id: 'scenarios', label: 'Think Fast', icon: Play },
    { id: 'vocabulary', label: 'Vocabulary', icon: Languages },
  ];

  return (
    <aside className="w-72 border-r border-brand-200 h-screen sticky top-0 bg-white/50 flex flex-col">
      <div className="p-6">
        <div className="flex items-center gap-2 mb-8">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white">
            <Sparkles size={24} />
          </div>
          <h1 className="text-2xl font-serif font-bold tracking-tight">LingoFlow</h1>
        </div>

        <div className="mb-8 p-4 rounded-2xl bg-brand-100/50 border border-brand-200">
          <p className="text-[10px] font-bold uppercase tracking-widest text-brand-500 mb-3">Learning Path</p>
          <div className="flex items-center justify-between gap-2">
            <select 
              value={sourceLang}
              onChange={(e) => setSourceLang(e.target.value)}
              className="bg-transparent text-sm font-bold focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.name}</option>)}
            </select>
            <ArrowRight size={14} className="text-brand-400" />
            <select 
              value={targetLang}
              onChange={(e) => setTargetLang(e.target.value)}
              className="bg-transparent text-sm font-bold focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.name}</option>)}
            </select>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id as View)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                currentView === item.id 
                  ? "bg-brand-600 text-white shadow-lg shadow-brand-600/20" 
                  : "text-brand-600 hover:bg-brand-100"
              )}
            >
              <item.icon size={18} />
              <span className="font-medium text-sm">{item.label}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-auto p-6">
        <div className="p-4 rounded-2xl bg-brand-900 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Trophy size={14} className="text-brand-300" />
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-70">Daily Goal</span>
          </div>
          <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-brand-300 w-3/4" />
          </div>
          <p className="text-[10px] mt-2 opacity-70">15/20 mins</p>
        </div>
      </div>
    </aside>
  );
};

const Dashboard = ({ onStartLesson }: { onStartLesson: (l: Lesson) => void }) => {
  return (
    <div className="max-w-4xl mx-auto py-12 px-8">
      <header className="mb-12">
        <h2 className="text-4xl font-serif font-bold mb-2">Welcome back, Learner!</h2>
        <p className="text-brand-500">Continue your journey to English mastery.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        <div className="p-6 rounded-3xl bg-brand-900 text-white shadow-xl flex flex-col justify-between aspect-video">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest opacity-60">Current Streak</span>
            <div className="text-5xl font-serif font-bold mt-2">12 Days</div>
          </div>
          <div className="flex items-center gap-2 text-sm opacity-80">
            <Sparkles size={16} />
            <span>You're in the top 5% of learners!</span>
          </div>
        </div>
        <div className="p-6 rounded-3xl bg-white border border-brand-200 shadow-sm flex flex-col justify-between aspect-video">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand-500">Next Milestone</span>
            <div className="text-3xl font-serif font-bold mt-2 text-brand-900">Intermediate B1</div>
          </div>
          <div className="space-y-2">
            <div className="h-1.5 w-full bg-brand-100 rounded-full overflow-hidden">
              <div className="h-full bg-brand-500 w-2/3" />
            </div>
            <p className="text-xs text-brand-500 font-medium">67% progress to next level</p>
          </div>
        </div>
      </div>

      <section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-serif font-bold">Recommended Lessons</h3>
          <button className="text-sm font-bold text-brand-600 hover:underline">View All</button>
        </div>
        <div className="space-y-4">
          {MOCK_LESSONS.map((lesson) => (
            <div 
              key={lesson.id}
              className="group p-5 rounded-2xl bg-white border border-brand-200 flex items-center justify-between hover:border-brand-400 transition-all duration-300 cursor-pointer"
              onClick={() => onStartLesson(lesson)}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-xl flex items-center justify-center",
                  lesson.completed ? "bg-green-50 text-green-600" : "bg-brand-50 text-brand-600"
                )}>
                  {lesson.completed ? <CheckCircle2 size={24} /> : <Play size={24} />}
                </div>
                <div>
                  <h4 className="font-bold text-brand-900">{lesson.title}</h4>
                  <p className="text-sm text-brand-500">{lesson.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold uppercase tracking-wider text-brand-400">{lesson.level}</div>
                  <div className="text-sm text-brand-500">{lesson.duration}</div>
                </div>
                <ChevronRight size={20} className="text-brand-300 group-hover:text-brand-600 transition-colors" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const LanguageBridge = ({ sourceLang, targetLang }: { sourceLang: string, targetLang: string }) => {
  const [input, setInput] = useState('');
  const [result, setResult] = useState<Correction | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleConvert = async () => {
    if (!input.trim() || isLoading) return;
    setIsLoading(true);
    try {
      const correction = await getGrammarCorrection(input, sourceLang, targetLang);
      setResult(correction);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-12 px-8">
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-600 text-xs font-bold uppercase tracking-widest mb-4">
          <Sparkles size={12} />
          Unique Feature
        </div>
        <h2 className="text-4xl font-serif font-bold mb-3">Language Bridge</h2>
        <p className="text-brand-500">Speak naturally in your native tongue (or a mix like Hinglish) and see it transformed into perfect {targetLang}.</p>
      </header>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-3xl border border-brand-200 shadow-sm">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Example: "Kal main market gaya tha and I bought some fruits."`}
            className="w-full h-32 bg-transparent resize-none focus:outline-none text-lg font-serif"
          />
          <div className="flex justify-end mt-4">
            <button
              onClick={handleConvert}
              disabled={isLoading || !input.trim()}
              className="bg-brand-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-brand-800 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? 'Bridging...' : 'Refine to ' + targetLang}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="bg-brand-900 text-white p-8 rounded-3xl shadow-xl">
                <div className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Refined {targetLang}</div>
                <p className="text-2xl font-serif leading-relaxed">{result.corrected}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white p-6 rounded-3xl border border-brand-200">
                  <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-2">Why this works</div>
                  <p className="text-sm text-brand-600 leading-relaxed">{result.explanation}</p>
                </div>
                {result.culturalNote && (
                  <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                    <div className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-2">Cultural Nuance</div>
                    <p className="text-sm text-amber-800 leading-relaxed">{result.culturalNote}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const ThinkFastScenarios = ({ sourceLang, targetLang }: { sourceLang: string, targetLang: string }) => {
  const [scenario, setScenario] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userResponse, setUserResponse] = useState('');
  const [feedback, setFeedback] = useState<any>(null);

  const loadNewScenario = async () => {
    setIsLoading(true);
    setScenario(null);
    setFeedback(null);
    setUserResponse('');
    try {
      const s = await generateScenario(sourceLang, targetLang);
      setScenario(s);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkResponse = async () => {
    setIsLoading(true);
    try {
      const f = await getGrammarCorrection(userResponse, sourceLang, targetLang);
      setFeedback(f);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNewScenario();
  }, [sourceLang, targetLang]);

  return (
    <div className="max-w-3xl mx-auto py-12 px-8">
      <header className="mb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-100 text-brand-600 text-xs font-bold uppercase tracking-widest mb-4">
          <Play size={12} />
          Immersion Mode
        </div>
        <h2 className="text-4xl font-serif font-bold mb-3">Think Fast</h2>
        <p className="text-brand-500">We give you a situation in {sourceLang}. You must describe it or respond in {targetLang}. No translating—just thinking!</p>
      </header>

      {isLoading && !scenario ? (
        <div className="h-64 bg-brand-100 rounded-3xl animate-pulse" />
      ) : scenario && (
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-brand-200 shadow-sm">
            <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-4">The Situation ({sourceLang})</div>
            <p className="text-2xl font-serif text-brand-900 mb-6 italic">"{scenario.situation}"</p>
            <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-2">Your Challenge</div>
            <p className="text-brand-600">{scenario.prompt}</p>
          </div>

          <div className="bg-brand-50 p-6 rounded-3xl border-2 border-dashed border-brand-200">
            <textarea
              value={userResponse}
              onChange={(e) => setUserResponse(e.target.value)}
              placeholder={`Respond in ${targetLang}...`}
              className="w-full h-32 bg-transparent resize-none focus:outline-none text-lg"
            />
            <div className="flex justify-between items-center mt-4">
              <button 
                onClick={loadNewScenario}
                className="text-sm font-bold text-brand-500 hover:text-brand-900"
              >
                Skip Scenario
              </button>
              <button
                onClick={checkResponse}
                disabled={isLoading || !userResponse.trim()}
                className="bg-brand-900 text-white px-8 py-3 rounded-2xl font-bold hover:bg-brand-800 transition-all disabled:opacity-50"
              >
                {isLoading ? 'Analyzing...' : 'Submit Response'}
              </button>
            </div>
          </div>

          {feedback && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-green-50 p-8 rounded-3xl border border-green-100"
            >
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="text-green-600" size={20} />
                <span className="font-bold text-green-800">Feedback</span>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-green-600 mb-1">A more native way to say it:</div>
                  <p className="text-xl font-serif text-green-900">{feedback.corrected}</p>
                </div>
                <p className="text-sm text-green-700">{feedback.explanation}</p>
              </div>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};

const AIChat = ({ sourceLang, targetLang }: { sourceLang: string, targetLang: string }) => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', text: string }[]>([
    { role: 'model', text: `Hello! I'm Lingo, your AI ${targetLang} tutor. I can help you translate your thoughts from ${sourceLang} to ${targetLang}. What's on your mind?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [correction, setCorrection] = useState<Correction | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setIsLoading(true);
    setCorrection(null);

    try {
      const correctionPromise = getGrammarCorrection(userText, sourceLang, targetLang);
      
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const response = await getChatResponse(userText, history, sourceLang, targetLang);
      const corr = await correctionPromise;

      setMessages(prev => [...prev, { role: 'model', text: response || "I'm sorry, I couldn't process that." }]);
      
      if (corr.original.toLowerCase() !== corr.corrected.toLowerCase()) {
        setCorrection(corr);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-white">
      <header className="p-6 border-b border-brand-200 flex items-center justify-between bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-600 rounded-full flex items-center justify-center text-white">
            <MessageSquare size={20} />
          </div>
          <div>
            <h3 className="font-bold">Chat with Lingo</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-brand-500 font-medium">{sourceLang} → {targetLang}</span>
            </div>
          </div>
        </div>
        <button 
          onClick={() => setMessages([{ role: 'model', text: `Hello! I'm Lingo, your AI ${targetLang} tutor.` }])}
          className="p-2 text-brand-400 hover:text-brand-600 transition-colors"
        >
          <RotateCcw size={20} />
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            key={i}
            className={cn(
              "flex w-full",
              msg.role === 'user' ? "justify-end" : "justify-start"
            )}
          >
            <div className={cn(
              "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
              msg.role === 'user' 
                ? "bg-brand-900 text-white rounded-tr-none" 
                : "bg-brand-100 text-brand-900 rounded-tl-none"
            )}>
              <Markdown>{msg.text}</Markdown>
            </div>
          </motion.div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-brand-100 p-4 rounded-2xl rounded-tl-none flex gap-1">
              <div className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <div className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <div className="w-1.5 h-1.5 bg-brand-400 rounded-full animate-bounce" />
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {correction && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-6 py-4 bg-amber-50 border-t border-amber-100"
          >
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-amber-100 rounded-lg text-amber-700">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-1">Refinement Tip</p>
                <div className="text-sm text-amber-900">
                  <span className="line-through opacity-50 mr-2">{correction.original}</span>
                  <span className="font-bold text-green-700">{correction.corrected}</span>
                </div>
                <p className="text-xs text-amber-700 mt-1">{correction.explanation}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-6 border-t border-brand-200 bg-white">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Type in ${sourceLang}, ${targetLang}, or a mix...`}
            className="flex-1 bg-brand-50 border border-brand-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="bg-brand-600 text-white p-3 rounded-xl hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-brand-600/20"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

const VocabularyView = ({ sourceLang, targetLang }: { sourceLang: string, targetLang: string }) => {
  const [topic, setTopic] = useState('Travel');
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [flippedIndex, setFlippedIndex] = useState<number | null>(null);

  const fetchWords = async () => {
    setIsLoading(true);
    try {
      const newWords = await generateVocabulary(topic, sourceLang, targetLang);
      setWords(newWords);
      setFlippedIndex(null);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWords();
  }, [sourceLang, targetLang]);

  return (
    <div className="max-w-4xl mx-auto py-12 px-8">
      <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-serif font-bold mb-2">Vocabulary Builder</h2>
          <p className="text-brand-500">Expand your {targetLang} lexicon with {sourceLang} translations.</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="text" 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="bg-white border border-brand-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            placeholder="Enter a topic..."
          />
          <button 
            onClick={fetchWords}
            disabled={isLoading}
            className="bg-brand-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-brand-700 disabled:opacity-50 transition-all"
          >
            Generate
          </button>
        </div>
      </header>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-64 rounded-3xl bg-brand-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {words.map((word, i) => (
            <div 
              key={i}
              className="group relative h-64 perspective-1000 cursor-pointer"
              onClick={() => setFlippedIndex(flippedIndex === i ? null : i)}
            >
              <motion.div
                initial={false}
                animate={{ rotateY: flippedIndex === i ? 180 : 0 }}
                transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
                className="w-full h-full relative preserve-3d"
              >
                {/* Front */}
                <div className="absolute inset-0 backface-hidden bg-white border border-brand-200 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-sm group-hover:shadow-md transition-shadow">
                  <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-4">{targetLang}</div>
                  <h3 className="text-3xl font-serif font-bold text-brand-900 mb-1">{word.word}</h3>
                  <p className="text-sm text-brand-500 font-mono italic mb-4">{word.pronunciation}</p>
                  <div className="text-lg font-medium text-brand-600 bg-brand-50 px-4 py-1 rounded-full">{word.translation}</div>
                </div>

                {/* Back */}
                <div 
                  className="absolute inset-0 backface-hidden bg-brand-900 text-white rounded-3xl p-8 flex flex-col justify-center shadow-xl"
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  <div className="text-xs font-bold uppercase tracking-widest opacity-50 mb-4">Definition</div>
                  <p className="text-lg font-serif mb-6 leading-relaxed">{word.definition}</p>
                  <div className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Example</div>
                  <p className="text-sm italic opacity-90">"{word.example}"</p>
                </div>
              </motion.div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [sourceLang, setSourceLang] = useState('Hindi');
  const [targetLang, setTargetLang] = useState('English');

  const startLesson = (lesson: Lesson) => {
    setCurrentLesson(lesson);
    setView('lesson');
  };

  return (
    <div className="flex min-h-screen bg-brand-50">
      <Sidebar 
        currentView={view} 
        setView={setView} 
        sourceLang={sourceLang}
        targetLang={targetLang}
        setSourceLang={setSourceLang}
        setTargetLang={setTargetLang}
      />
      
      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait">
          {view === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Dashboard onStartLesson={startLesson} />
            </motion.div>
          )}

          {view === 'chat' && (
            <motion.div
              key="chat"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="h-full"
            >
              <AIChat sourceLang={sourceLang} targetLang={targetLang} />
            </motion.div>
          )}

          {view === 'bridge' && (
            <motion.div
              key="bridge"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <LanguageBridge sourceLang={sourceLang} targetLang={targetLang} />
            </motion.div>
          )}

          {view === 'scenarios' && (
            <motion.div
              key="scenarios"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <ThinkFastScenarios sourceLang={sourceLang} targetLang={targetLang} />
            </motion.div>
          )}

          {view === 'vocabulary' && (
            <motion.div
              key="vocabulary"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <VocabularyView sourceLang={sourceLang} targetLang={targetLang} />
            </motion.div>
          )}

          {view === 'lesson' && currentLesson && (
            <motion.div
              key="lesson"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="max-w-3xl mx-auto py-20 px-8"
            >
              <button 
                onClick={() => setView('dashboard')}
                className="text-sm font-bold text-brand-500 mb-8 flex items-center gap-2 hover:text-brand-900 transition-colors"
              >
                <ChevronRight size={16} className="rotate-180" />
                Back to Dashboard
              </button>
              
              <div className="p-12 rounded-[40px] bg-white border border-brand-200 shadow-sm text-center">
                <div className="w-20 h-20 bg-brand-100 rounded-3xl flex items-center justify-center text-brand-600 mx-auto mb-8">
                  <BookOpen size={40} />
                </div>
                <h2 className="text-4xl font-serif font-bold mb-4">{currentLesson.title}</h2>
                <p className="text-xl text-brand-500 mb-12 max-w-md mx-auto">{currentLesson.description}</p>
                
                <div className="grid grid-cols-3 gap-4 mb-12">
                  <div className="p-4 rounded-2xl bg-brand-50">
                    <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">Level</div>
                    <div className="font-bold">{currentLesson.level}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-brand-50">
                    <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">Duration</div>
                    <div className="font-bold">{currentLesson.duration}</div>
                  </div>
                  <div className="p-4 rounded-2xl bg-brand-50">
                    <div className="text-xs font-bold uppercase tracking-widest text-brand-400 mb-1">Type</div>
                    <div className="font-bold">Interactive</div>
                  </div>
                </div>

                <button className="w-full bg-brand-900 text-white py-5 rounded-2xl font-bold text-lg hover:bg-brand-800 transition-all flex items-center justify-center gap-3 shadow-xl shadow-brand-900/10">
                  Start Lesson Now
                  <ArrowRight size={20} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <style>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
        }
      `}</style>
    </div>
  );
}
