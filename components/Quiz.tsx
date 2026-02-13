import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { CheckCircle, XCircle, Info, Image as ImageIcon, Loader2, Sparkles, X, ChevronRight } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

interface QuizProps {
  questions: QuizQuestion[];
  onComplete: () => void;
}

export const Quiz: React.FC<QuizProps> = ({ questions, onComplete }) => {
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  
  // Image generation states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [showImageModal, setShowImageModal] = useState(false);

  const currentQuestion = questions[currentQuestionIdx];

  const handleOptionSelect = (idx: number) => {
    if (showResult) return;
    setSelectedOption(idx);
  };

  const handleSubmit = () => {
    setShowResult(true);
    if (selectedOption === currentQuestion.correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    setGeneratedImage(null);
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
      setSelectedOption(null);
      setShowResult(false);
    } else {
      onComplete();
    }
  };

  const generateVisualAid = async () => {
    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `A detailed, professional technical diagram for petroleum engineers showing: ${currentQuestion.question}. Context: Sustained Casing Pressure (SCP) and micro-annulus failure mechanisms. Clear, educational, high contrast.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64Data = part.inlineData.data;
          setGeneratedImage(`data:image/png;base64,${base64Data}`);
          setShowImageModal(true);
          break;
        }
      }
    } catch (error) {
      console.error("Image generation failed:", error);
      alert("Failed to generate visual aid. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-8 relative">
      <div className="bg-slate-800 rounded-xl p-8 border border-slate-700 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <div className="flex flex-col">
            <h2 className="text-2xl font-bold text-white">Knowledge Check</h2>
            <span className="text-slate-400 text-sm">Question {currentQuestionIdx + 1} of {questions.length}</span>
          </div>
          
          <button
            onClick={generateVisualAid}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 rounded-lg transition-all disabled:opacity-50 text-xs font-bold uppercase tracking-wider"
            title="Generate AI Visual Aid"
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            {isGenerating ? "Generating..." : "Visual Aid"}
          </button>
        </div>

        <div className="mb-8">
          <h3 className="text-lg font-medium text-slate-200 mb-6">{currentQuestion.question}</h3>
          
          {generatedImage && !showImageModal && (
            <button 
                onClick={() => setShowImageModal(true)}
                className="mb-6 w-full h-32 rounded-lg overflow-hidden border border-slate-600 group relative"
            >
                <img src={generatedImage} alt="Visual Aid" className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                    <span className="text-white text-sm font-bold flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" /> View AI Diagram
                    </span>
                </div>
            </button>
          )}

          <div className="space-y-4">
            {currentQuestion.options.map((option, idx) => {
              const isCorrect = idx === currentQuestion.correctAnswer;
              const isSelected = selectedOption === idx;
              
              let containerClass = "w-full p-4 rounded-xl text-left border transition-all duration-300 ";
              let explanationClass = "mt-3 pt-3 border-t text-sm leading-relaxed animate-in slide-in-from-top-1 duration-300 ";
              
              if (showResult) {
                  if (isCorrect) {
                      containerClass += "bg-green-500/10 border-green-500/50 text-green-100 ring-1 ring-green-500/20";
                      explanationClass += "border-green-500/20 text-green-400/90";
                  } else if (isSelected) {
                      containerClass += "bg-red-500/10 border-red-500/50 text-red-100 ring-1 ring-red-500/20";
                      explanationClass += "border-red-500/20 text-red-400/90";
                  } else {
                      containerClass += "bg-slate-800/50 border-slate-700/50 text-slate-500 opacity-60";
                      explanationClass += "border-slate-700/30 text-slate-500";
                  }
              } else {
                  if (isSelected) {
                      containerClass += "bg-blue-600 border-blue-400 text-white shadow-lg shadow-blue-500/20 transform scale-[1.02]";
                  } else {
                      containerClass += "bg-slate-700/40 border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500";
                  }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(idx)}
                  className={containerClass}
                  disabled={showResult}
                >
                  <div className="flex items-center justify-between font-medium">
                      <div className="flex items-center gap-3">
                          {!showResult && <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-white' : 'bg-slate-600'}`}></div>}
                          {option}
                      </div>
                      {showResult && isCorrect && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />}
                      {showResult && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />}
                  </div>

                  {showResult && (
                    <div className={explanationClass}>
                        <div className="flex gap-2">
                             <ChevronRight className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 opacity-50" />
                             <p>{currentQuestion.explanation[idx]}</p>
                        </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-slate-700">
          {!showResult ? (
            <button
              onClick={handleSubmit}
              disabled={selectedOption === null}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed font-bold uppercase tracking-wider text-xs transition-all shadow-lg shadow-blue-600/20"
            >
              Verify Answer
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="px-8 py-3 bg-slate-100 text-slate-900 rounded-xl hover:bg-white font-bold uppercase tracking-wider text-xs transition-all shadow-lg"
            >
              {currentQuestionIdx === questions.length - 1 ? 'Complete Module' : 'Continue to Next Question'}
            </button>
          )}
        </div>
      </div>

      {/* AI Image Lightbox */}
      {showImageModal && generatedImage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
            <div className="relative max-w-5xl w-full bg-slate-900 rounded-3xl border border-slate-700 overflow-hidden shadow-2xl">
                <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-800/30">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-lg">
                             <Sparkles className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div>
                             <span className="text-sm font-black text-white uppercase tracking-widest">Technical Visualization</span>
                             <p className="text-[10px] text-slate-400">AI-Generated Reference for Petroleum Engineering</p>
                        </div>
                    </div>
                    <button onClick={() => setShowImageModal(false)} className="bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white p-2 rounded-full transition-colors">
                        <X className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-2 bg-slate-950">
                    <img src={generatedImage} alt="AI Visual Aid" className="w-full h-auto rounded-xl shadow-inner border border-white/5" />
                </div>
                <div className="p-4 flex items-center gap-3 bg-slate-800/50">
                    <div className="p-2 bg-slate-900 rounded border border-slate-700">
                         <Info className="w-4 h-4 text-blue-400" />
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                        This diagram provides a structural reference for <span className="text-slate-200 font-semibold">{currentQuestion.question}</span>. Use it to visualize the spatial relationships between casing, cement, and formation barriers.
                    </p>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};