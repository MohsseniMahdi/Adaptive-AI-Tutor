
import React, { useState, useCallback } from 'react';
import { Onboarding } from './components/Onboarding';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Roadmap as RoadmapType, AppState, Step, StepType, LessonContent, QuizContent } from './types';
import * as geminiService from './services/geminiService';
import { BookOpenIcon } from './components/icons/BookOpenIcon';
import { ClipboardListIcon } from './components/icons/ClipboardListIcon';
import { LightBulbIcon } from './components/icons/LightBulbIcon';
import { CheckCircleIcon } from './components/icons/CheckCircleIcon';
import { marked } from 'marked';

// Helper to get icon for a step type
const StepIcon: React.FC<{ type: StepType, className?: string }> = ({ type, className }) => {
  switch (type) {
    case StepType.LESSON:
      return <BookOpenIcon className={className} />;
    case StepType.QUIZ:
      return <ClipboardListIcon className={className} />;
    case StepType.PROJECT:
      return <LightBulbIcon className={className} />;
    default:
      return null;
  }
};

const ContentView: React.FC<{
    step: Step,
    topic: string,
    learningStyle: string,
    onComplete: () => void
}> = ({ step, topic, learningStyle, onComplete }) => {
    const [content, setContent] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [image, setImage] = useState<string | null>(null);

    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
    const [submitted, setSubmitted] = useState(false);

    const fetchContent = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            let fetchedContent;
            if (step.type === StepType.LESSON) {
                fetchedContent = await geminiService.generateLessonContent(step.title, topic, learningStyle);
                if (fetchedContent.imagePrompt) {
                   geminiService.generateImage(fetchedContent.imagePrompt).then(setImage);
                }
            } else if (step.type === StepType.QUIZ) {
                fetchedContent = await geminiService.generateQuizContent(step.title, topic);
            } else {
                 fetchedContent = { title: step.title, content: step.description };
            }
            setContent(fetchedContent);
        } catch (e) {
            setError('Failed to load content. Please try again.');
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    }, [step, topic, learningStyle]);

    React.useEffect(() => {
        fetchContent();
        setSubmitted(false);
        setSelectedAnswers({});
    }, [fetchContent]);

    const handleQuizSubmit = () => {
        setSubmitted(true);
    };

    const getScore = () => {
        if (!content || step.type !== StepType.QUIZ) return { score: 0, total: 0 };
        const quizContent = content as QuizContent;
        let score = 0;
        quizContent.questions.forEach((q, index) => {
            if (selectedAnswers[index] === q.correctAnswerIndex) {
                score++;
            }
        });
        return { score, total: quizContent.questions.length };
    };

    if (isLoading) return <div className="flex items-center justify-center h-full"><LoadingSpinner message="Loading Content..." /></div>;
    if (error) return <div className="text-center text-red-400 p-8">{error}</div>;
    if (!content) return null;

    return (
        <div className="p-6 md:p-8 overflow-y-auto h-full bg-slate-800/50 rounded-lg">
            <h2 className="text-3xl font-bold text-sky-300 mb-4">{content.title}</h2>
            {step.type === StepType.LESSON && (
                <>
                    {image && <img src={image} alt={content.imagePrompt} className="rounded-lg mb-6 w-full max-h-80 object-cover" />}
                    <div className="prose prose-invert max-w-none prose-p:text-slate-300 prose-headings:text-slate-100" dangerouslySetInnerHTML={{ __html: marked(content.content) }} />
                </>
            )}
            {step.type === StepType.PROJECT && (
                <div className="prose prose-invert max-w-none prose-p:text-slate-300" dangerouslySetInnerHTML={{ __html: marked(content.content) }} />
            )}
             {step.type === StepType.QUIZ && (
                <div className="space-y-8">
                    {(content as QuizContent).questions.map((q, qIndex) => (
                        <div key={qIndex} className="bg-slate-700/50 p-4 rounded-lg">
                            <p className="font-semibold mb-3 text-slate-200">{qIndex + 1}. {q.question}</p>
                            <div className="space-y-2">
                                {q.options.map((option, oIndex) => {
                                    const isSelected = selectedAnswers[qIndex] === oIndex;
                                    let optionClass = "bg-slate-600 hover:bg-slate-500";
                                    if(submitted) {
                                        if(oIndex === q.correctAnswerIndex) {
                                            optionClass = "bg-green-800/50 ring-2 ring-green-500";
                                        } else if (isSelected) {
                                            optionClass = "bg-red-800/50 ring-2 ring-red-500";
                                        }
                                    } else if(isSelected) {
                                        optionClass = "bg-sky-700/80 ring-2 ring-sky-500";
                                    }

                                    return (
                                        <button key={oIndex} disabled={submitted} onClick={() => setSelectedAnswers(prev => ({...prev, [qIndex]: oIndex}))} className={`w-full text-left p-3 rounded-md transition-all duration-200 text-slate-300 ${optionClass}`}>
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>
                             {submitted && <p className="mt-3 text-sm p-3 bg-slate-800 rounded-md text-slate-400"><strong>Explanation:</strong> {q.explanation}</p>}
                        </div>
                    ))}
                    {submitted && (
                        <div className="text-center p-4 bg-slate-800 rounded-lg">
                            <h3 className="text-2xl font-bold text-white">Quiz Complete!</h3>
                            <p className="text-xl text-sky-300">You scored: {getScore().score} / {getScore().total}</p>
                        </div>
                    )}
                    <button onClick={submitted ? onComplete : handleQuizSubmit} className="mt-8 w-full px-6 py-3 bg-sky-600 text-white font-bold rounded-lg hover:bg-sky-500 transition-colors">
                        {submitted ? 'Mark as Complete' : 'Submit Answers'}
                    </button>
                </div>
            )}

            {(step.type === StepType.LESSON || step.type === StepType.PROJECT) && (
                 <button onClick={onComplete} className="mt-8 w-full px-6 py-3 bg-sky-600 text-white font-bold rounded-lg hover:bg-sky-500 transition-colors">
                    Mark as Complete
                </button>
            )}
        </div>
    );
};

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.ONBOARDING);
  const [roadmap, setRoadmap] = useState<RoadmapType | null>(null);
  const [userPrefs, setUserPrefs] = useState({ topic: '', goals: '', learningStyle: '' });
  const [error, setError] = useState<string | null>(null);
  
  const [activeStep, setActiveStep] = useState<{ moduleIndex: number, stepIndex: number } | null>(null);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const handleStartLearning = async (topic: string, goals: string, learningStyle: string) => {
    setAppState(AppState.GENERATING);
    setUserPrefs({ topic, goals, learningStyle });
    setError(null);
    try {
      const generatedRoadmap = await geminiService.generateRoadmap(topic, goals, learningStyle);
      setRoadmap(generatedRoadmap);
      setAppState(AppState.LEARNING);
    } catch (e: any) {
      setError(e.message || 'An unexpected error occurred.');
      setAppState(AppState.ONBOARDING);
    }
  };

  const handleSelectStep = (moduleIndex: number, stepIndex: number) => {
     setActiveStep({ moduleIndex, stepIndex });
  };
  
  const handleCompleteStep = () => {
    if (!activeStep) return;
    const key = `${activeStep.moduleIndex}-${activeStep.stepIndex}`;
    setCompletedSteps(prev => ({ ...prev, [key]: true }));
    setActiveStep(null);
  };
  
  const getActiveStepDetails = (): Step | null => {
      if(!roadmap || activeStep === null) return null;
      return roadmap.modules[activeStep.moduleIndex].steps[activeStep.stepIndex];
  }

  if (appState === AppState.ONBOARDING) {
    return <Onboarding onComplete={handleStartLearning} />;
  }

  if (appState === AppState.GENERATING) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <LoadingSpinner message="Building Your Roadmap..." />
      </div>
    );
  }

  if (appState === AppState.LEARNING && roadmap) {
    return (
      <div className="flex h-screen bg-slate-900 font-sans">
        {/* Roadmap Sidebar */}
        <aside className="w-1/3 max-w-md h-full bg-slate-800/50 p-6 overflow-y-auto flex-shrink-0">
          <h1 className="text-2xl font-bold text-sky-300 mb-1">{roadmap.title}</h1>
          <p className="text-slate-400 mb-6">{roadmap.description}</p>
          <div className="space-y-6">
            {roadmap.modules.map((module, moduleIndex) => (
              <div key={moduleIndex}>
                <h2 className="text-xl font-semibold text-white mb-3">{`Module ${moduleIndex + 1}: ${module.title}`}</h2>
                <ul className="space-y-2 border-l-2 border-slate-700 ml-2">
                  {module.steps.map((step, stepIndex) => {
                    const isCompleted = !!completedSteps[`${moduleIndex}-${stepIndex}`];
                    const isActive = activeStep?.moduleIndex === moduleIndex && activeStep?.stepIndex === stepIndex;
                    return (
                      <li key={stepIndex}>
                        <button onClick={() => handleSelectStep(moduleIndex, stepIndex)} className={`w-full text-left flex items-center p-3 rounded-lg transition-colors ${isActive ? 'bg-sky-800/50' : 'hover:bg-slate-700/50'}`}>
                           <div className="relative flex items-center justify-center">
                                <span className="absolute -left-[1.2rem] h-5 w-5 bg-slate-700 rounded-full flex items-center justify-center">
                                    {isCompleted ? <CheckCircleIcon className="h-5 w-5 text-green-400" /> : <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-sky-400' : 'bg-slate-500'}`}></span>}
                                </span>
                           </div>
                           <StepIcon type={step.type} className={`h-5 w-5 mr-3 flex-shrink-0 ${isCompleted ? 'text-green-400' : 'text-slate-400'}`} />
                           <span className={`flex-grow ${isCompleted ? 'text-slate-500 line-through' : 'text-slate-300'}`}>{step.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 h-full p-6">
            <div className="w-full h-full bg-slate-800 rounded-2xl shadow-lg shadow-black/20 overflow-hidden">
                {activeStep && getActiveStepDetails() ? (
                    <ContentView
                        step={getActiveStepDetails()!}
                        topic={userPrefs.topic}
                        learningStyle={userPrefs.learningStyle}
                        onComplete={handleCompleteStep}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <CheckCircleIcon className="w-24 h-24 text-sky-400 mb-4"/>
                        <h2 className="text-3xl font-bold text-white">Your Roadmap is Ready!</h2>
                        <p className="text-slate-400 mt-2 max-w-md">Select a step from the panel on the left to begin your learning adventure. Keep up the great work!</p>
                    </div>
                )}
            </div>
        </main>
      </div>
    );
  }
  
  return null;
}
