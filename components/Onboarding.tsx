
import React, { useState } from 'react';
import { LightBulbIcon } from './icons/LightBulbIcon';

interface OnboardingProps {
  onComplete: (topic: string, goals: string, learningStyle: string) => void;
}

const learningStyles = [
  "Visual (Diagrams, charts, and videos)",
  "Auditory (Lectures and discussions)",
  "Kinesthetic (Hands-on projects and practice)",
  "Reading/Writing (Articles and note-taking)",
];

export const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [topic, setTopic] = useState('');
  const [goals, setGoals] = useState('');
  const [learningStyle, setLearningStyle] = useState(learningStyles[0]);

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      onComplete(topic, goals, learningStyle);
    }
  };
  
  const canProceed = () => {
    if (step === 1) return topic.trim() !== '';
    if (step === 2) return goals.trim() !== '';
    return true;
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-2xl bg-slate-800 rounded-2xl shadow-2xl shadow-sky-900/20 p-8 space-y-8 transform transition-all duration-500">
        <div className="text-center">
            <LightBulbIcon className="w-16 h-16 mx-auto text-sky-400 mb-4" />
          <h1 className="text-4xl font-bold text-white">Welcome to Your AI Tutor</h1>
          <p className="text-slate-400 mt-2">Let's build your personalized path to knowledge.</p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-700 rounded-full h-2.5">
            <div className="bg-sky-500 h-2.5 rounded-full transition-all duration-500" style={{width: `${(step/3) * 100}%`}}></div>
        </div>

        <div className="transition-opacity duration-500">
          {step === 1 && (
            <div className="space-y-4">
              <label htmlFor="topic" className="block text-xl font-medium text-slate-300">What do you want to learn today?</label>
              <input
                type="text"
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition"
                placeholder="e.g., 'Quantum Physics' or 'React.js'"
              />
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <label htmlFor="goals" className="block text-xl font-medium text-slate-300">What are your learning goals?</label>
              <textarea
                id="goals"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-sky-500 focus:border-sky-500 outline-none transition"
                placeholder="e.g., 'Build a cool project', 'Pass an exam', 'Impress my friends with new knowledge'"
              />
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <label className="block text-xl font-medium text-slate-300">How do you learn best?</label>
              <div className="space-y-3">
                {learningStyles.map((style) => (
                  <label key={style} className="flex items-center p-4 bg-slate-700 rounded-lg cursor-pointer hover:bg-slate-600 transition">
                    <input
                      type="radio"
                      name="learningStyle"
                      value={style}
                      checked={learningStyle === style}
                      onChange={() => setLearningStyle(style)}
                      className="h-5 w-5 text-sky-500 bg-slate-800 border-slate-600 focus:ring-sky-500"
                    />
                    <span className="ml-4 text-slate-300">{style}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="px-8 py-3 bg-sky-600 text-white font-bold rounded-lg hover:bg-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-500 focus:ring-opacity-50 transition-all duration-300 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            {step < 3 ? 'Next' : 'Generate My Roadmap'}
          </button>
        </div>
      </div>
    </div>
  );
};
