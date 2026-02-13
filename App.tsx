import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { PressureSimulator } from './components/PressureSimulator';
import { Quiz } from './components/Quiz';
import { AITutor } from './components/AITutor';
import { VideoPlayer } from './components/VideoPlayer';
import { COURSE_MODULES } from './constants';
import { PlayCircle, CheckCircle, Award, ArrowRight, RefreshCcw, Sun, Moon } from 'lucide-react';

const App: React.FC = () => {
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [completedModules, setCompletedModules] = useState<string[]>([]);
  const [showCertificate, setShowCertificate] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const currentModule = COURSE_MODULES[currentModuleIndex];

  const handleModuleComplete = () => {
    if (!completedModules.includes(currentModule.id)) {
      setCompletedModules(prev => [...prev, currentModule.id]);
    }
  };

  const handleNextModule = () => {
    handleModuleComplete();
    if (currentModuleIndex < COURSE_MODULES.length - 1) {
      setCurrentModuleIndex(prev => prev + 1);
    } else {
        setShowCertificate(true);
    }
  };

  const restartCourse = () => {
      setCurrentModuleIndex(0);
      setCompletedModules([]);
      setShowCertificate(false);
  };

  if (showCertificate) {
    return (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors duration-300">
            <div className="flex-1 flex items-center justify-center p-8 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/10 via-transparent to-transparent dark:from-blue-900/20 dark:via-slate-950 dark:to-slate-950">
                <div className="max-w-2xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl p-12 shadow-2xl relative overflow-hidden text-center">
                    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
                    
                    <div className="flex justify-center mb-8">
                        <div className="relative">
                            <div className="absolute inset-0 bg-blue-500 blur-2xl opacity-20 animate-pulse"></div>
                            <Award className="w-24 h-24 text-blue-500 relative z-10" />
                        </div>
                    </div>

                    <h1 className="text-4xl font-black mb-4">Course Completed!</h1>
                    <p className="text-slate-600 dark:text-slate-400 text-lg mb-8">
                        You have successfully completed the <span className="text-slate-900 dark:text-white font-semibold">Well Integrity: Sustained Casing Pressure</span> training.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10 text-left">
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50">
                            <h4 className="text-blue-500 dark:text-blue-400 text-xs font-bold uppercase mb-1">Key Competency</h4>
                            <p className="text-sm text-slate-700 dark:text-slate-200">Identify micro-annulus pathways</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50">
                            <h4 className="text-blue-500 dark:text-blue-400 text-xs font-bold uppercase mb-1">Key Competency</h4>
                            <p className="text-sm text-slate-700 dark:text-slate-200">Execute Diagnostic Bleed-downs</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50">
                            <h4 className="text-blue-500 dark:text-blue-400 text-xs font-bold uppercase mb-1">Key Competency</h4>
                            <p className="text-sm text-slate-700 dark:text-slate-200">Analyze SCP recharge data</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700/50">
                            <h4 className="text-blue-500 dark:text-blue-400 text-xs font-bold uppercase mb-1">Key Competency</h4>
                            <p className="text-sm text-slate-700 dark:text-slate-200">Barrier restoration decision-making</p>
                        </div>
                    </div>

                    <div className="flex gap-4 justify-center">
                        <button 
                            onClick={restartCourse}
                            className="flex items-center gap-2 px-6 py-3 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white rounded-xl font-bold transition-all"
                        >
                            <RefreshCcw className="w-4 h-4" /> Start Over
                        </button>
                        <button 
                            className="flex items-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-500/20 transition-all"
                        >
                            Download Certificate <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
            <AITutor />
        </div>
    );
  }

  const renderContent = () => {
    switch (currentModule.type) {
      case 'simulation':
        return (
          <div className="flex flex-col gap-6">
            <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-6 rounded-xl shadow-sm">
               <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">Simulation Briefing</h3>
               <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
                 {currentModule.transcriptSegment}
               </p>
               <div className="bg-blue-500/5 border border-blue-500/20 p-4 rounded-lg flex items-start gap-3">
                  <div className="mt-1 p-1 bg-blue-500 rounded text-white"><PlayCircle className="w-3 h-3" /></div>
                  <div className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                    <strong className="text-blue-600 dark:text-blue-400">Objective:</strong> Toggle between the two scenarios below. Open the bleed valve to zero the pressure, then close it and monitor for 20 seconds. Identify which well is exhibiting an active recharge failure.
                  </div>
               </div>
            </div>
            <PressureSimulator />
            <div className="flex justify-end mt-8">
               <button 
                onClick={handleNextModule}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/10"
               >
                 Mark Simulation Complete <CheckCircle className="w-4 h-4" />
               </button>
            </div>
          </div>
        );
      case 'quiz':
        return (
          <div className="flex flex-col gap-6">
             <div className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-6 rounded-xl mb-4 shadow-sm">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed italic text-lg">
                    "{currentModule.transcriptSegment}"
                </p>
            </div>
            <Quiz 
                questions={currentModule.quizData || []} 
                onComplete={handleNextModule} 
            />
          </div>
        );
      case 'video':
      default:
        return (
          <div className="max-w-4xl mx-auto">
            <VideoPlayer 
                src={currentModule.videoUrl}
                title={currentModule.title}
                duration={currentModule.duration}
                transcriptSegment={currentModule.transcriptSegment}
                segments={currentModule.segments}
                onComplete={() => {
                   if (!completedModules.includes(currentModule.id)) {
                      setCompletedModules(prev => [...prev, currentModule.id]);
                   }
                }}
            />

            <div className="prose dark:prose-invert max-w-none mt-12">
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Module Summary</h3>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 leading-relaxed text-lg shadow-sm">
                    {currentModule.transcriptSegment}
                </div>
                
                <div className="mt-8 flex justify-end">
                    <button 
                        onClick={handleNextModule}
                        className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-semibold shadow-lg hover:shadow-blue-500/20 transition-all flex items-center gap-2"
                    >
                        Next Lesson <PlayCircle className="w-5 h-5" />
                    </button>
                </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans transition-colors duration-300">
      <Sidebar 
        modules={COURSE_MODULES} 
        currentModuleIndex={currentModuleIndex} 
        completedModules={completedModules}
        onSelectModule={setCurrentModuleIndex}
      />
      
      <main className="flex-1 overflow-y-auto relative">
        <header className="sticky top-0 z-20 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4 flex justify-between items-center transition-colors duration-300">
            <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{currentModule.title}</h2>
                <p className="text-sm text-slate-500">Module {currentModuleIndex + 1} of {COURSE_MODULES.length}</p>
            </div>
            <div className="flex gap-4 items-center">
                <button
                  onClick={toggleTheme}
                  className="p-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-lg transition-all border border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                  title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
                >
                  {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  <span className="hidden sm:inline">{theme === 'light' ? 'Dark' : 'Light'}</span>
                </button>
                <div className="hidden md:flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tighter">Live Session</span>
                </div>
            </div>
        </header>

        <div className="p-8 pb-32">
            {renderContent()}
        </div>
      </main>

      <AITutor />
    </div>
  );
};

export default App;