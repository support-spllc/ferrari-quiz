import React, { useState, useEffect } from 'react';
import { ChevronDown, CheckCircle, Loader2 } from 'lucide-react';
import { supabase } from './lib/supabase';
import ferrariLogo from './assets/Ferrari Logo White copy.png';
import backgroundImage from './assets/HCLS_Light_Gradients_RGB_V1_1920X1080.png';

const FerrariQuiz = () => {
  // Quiz data
  const quizData = [
    {
      id: 1,
      question: "How many times has Ferrari secured a podium at the Monza Grand Prix?",
      type: "multiple-choice",
      options: ["60+", "40-59", "20-39", "Fewer than 20"]
    },
    {
      id: 2,
      question: "Which HCLSoftware products are leveraged by Ferrari?",
      type: "multiple-choice",
      options: ["BigFix, AppScan, Unica", "Volt MX, Domino, Workload Automation", "OneTest, Launch, Accelerate", "All of the above"]
    },
    {
      id: 3,
      question: "Which product does Ferrari use to ensure corporate compliance?",
      type: "multiple-choice",
      options: ["BigFix", "AppScan", "Domino", "Unica"]
    },
    {
      id: 4,
      question: "Which HCLSoftware product supports Ferrari with an integrated application security platform for vulnerability detection?",
      type: "multiple-choice",
      options: ["AppScan", "OneTest", "BigFix", "Volt MX"]
    },
    {
      id: 5,
      question: "How many HCLSoftware logos are on the Ferrari Formula 1 car?",
      type: "multiple-choice",
      options: ["2", "3", "4", "5"]
    },
    {
      id: 6,
      question: "HCLSoftware is helping accelerate Ferrari's Digital+ journey. (True or False)",
      type: "multiple-choice",
      options: ["True", "False"]
    },
    {
      id: 7,
      question: "What year did HCLSoftware and Scuderia Ferrari's HP partnership commence?",
      type: "multiple-choice",
      options: ["2021", "2022", "2023", "2024"]
    }
  ];

  // State management
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [interested, setInterested] = useState(false);

  // Email validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  // Handle answer selection
  const handleAnswer = (questionId, answer, position = null) => {
    if (position !== null) {
      // Prevent duplicate selections
      const currentRanking = answers[questionId] || {};
      const values = Object.values(currentRanking);
      if (values.includes(answer)) return; // Don't allow duplicates

      setAnswers(prev => ({
        ...prev,
        [questionId]: { ...prev[questionId], [position]: answer }
      }));
    } else {
      setAnswers(prev => ({ ...prev, [questionId]: answer }));
    }
  };

  // Check if current question is answered
  const isCurrentQuestionAnswered = () => {
    if (currentStep === 0 || currentStep > quizData.length + 1) return true;
    if (currentStep === quizData.length + 1) return isValidEmail(email);
    
    const currentQuestion = quizData[currentStep - 1];
    if (currentQuestion.type === 'ranking') {
      const ranking = answers[currentQuestion.id] || {};
      return Object.keys(ranking).length === 3;
    }
    return answers[currentQuestion.id] && answers[currentQuestion.id].trim() !== '';
  };

  // Submit quiz to database
  const submitQuiz = async () => {
    if (!isValidEmail(email)) {
      setSubmitError('Please enter a valid email address');
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    // Check for duplicate submission
    const { data: existing, error: checkError } = await supabase
      .from('quiz_submissions')
      .select('id')
      .eq('email', email)
      .limit(1);

    if (checkError) {
      setSubmitError('Error checking existing submissions. Please try again.');
      setIsSubmitting(false);
      return;
    }

    if (existing.length > 0) {
      setSubmitError('You have already submitted the quiz.');
      setIsSubmitting(false);
      return;
    }

    try {
      console.log("email", email);
      console.log("answers", answers);
      const { data: roleData } = await supabase.rpc('auth.role');
      console.log("Role", roleData);
      const { data, error } = await supabase
        .from('quiz_submissions')
        .insert([
          {
            email,
            answers,
            interested_in_hcl: interested
          }
        ]);

      if (error) {
        if (error.message.includes('duplicate key value')) {
          setSubmitError('You have already submitted the quiz.');
        } else if (error.message.includes('Public email addresses are not allowed')) {
          setSubmitError('Please use your corporate email address (e.g., john@acme.com).');
        } else {
          setSubmitError(error.message || 'Failed to submit quiz. Please try again.');
        }
      } else {
        setSubmitSuccess(true);
        setShowConfetti(true);
        setCurrentStep(prev => prev + 1);

        setTimeout(() => setShowConfetti(false), 3000);
      }
    } catch (error) {
      setSubmitError('Network error. Please check your connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Navigation functions
  const nextStep = () => setCurrentStep(prev => prev + 1);
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));
  const resetQuiz = () => {
    setCurrentStep(0);
    setAnswers({});
    setEmail('');
    setSubmitSuccess(false);
    setSubmitError('');
    setShowConfetti(false);
  };

  // Generate confetti
  const generateConfetti = () => {
    const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3'];
    return Array.from({ length: 50 }, (_, i) => ({
      id: i,
      color: colors[Math.floor(Math.random() * colors.length)],
      delay: Math.random() * 0.5,
      duration: 2 + Math.random() * 1,
      xStart: 20 + Math.random() * 60,
      xEnd: Math.random() * 100,
      rotation: Math.random() * 360,
      scale: 0.5 + Math.random() * 0.8,
    }));
  };

  // Welcome Screen
  if (currentStep === 0) {
    return (
      <div
        className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        ></div>
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 max-w-md w-full text-center relative z-10 border border-slate-700">
          {/* Ferrari Logo */}
          <img src={ferrariLogo} alt="Ferrari Logo" className="w-42 mx-auto mb-6" />

          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white mb-4">How much do you know about Formula 1?</h1>
            <div className="w-16 h-1 bg-blue-500 mx-auto mb-6"></div>
            <p className="text-gray-300 text-lg leading-relaxed">
              Answer our 7 Question Quiz and participate for amazing Scuderia Ferrari prizes!
            </p>
          </div>
          
          <button
            onClick={nextStep}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg transition duration-200 text-lg"
          >
            Start
          </button>
        </div>
      </div>
    );
  }

  // Question Pages
  if (currentStep >= 1 && currentStep <= quizData.length) {
    const currentQuestion = quizData[currentStep - 1];

    return (
      <div
        className="min-h-screen bg-cover bg-center relative flex items-center justify-center p-4"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 max-w-md w-full border border-slate-700">
          <img src={ferrariLogo} alt="Ferrari Logo" className="w-42 mx-auto mb-6" />

          {/* Progress indicator */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Question {currentStep} of {quizData.length}</span>
              <span>{Math.round((currentStep / quizData.length) * 100)}%</span>
            </div>
            <div className="w-full bg-slate-700 rounded-full h-2">
              <div 
                className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / quizData.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-6">{currentQuestion.question}</h2>

            {currentQuestion.type === 'ranking' ? (
              <div className="space-y-4">
                {currentQuestion.positions.map((position, posIndex) => (
                  <div key={posIndex} className="relative">
                    <select
                      value={answers[currentQuestion.id]?.[posIndex] || ''}
                      onChange={(e) => handleAnswer(currentQuestion.id, e.target.value, posIndex)}
                      className="w-full bg-slate-700 text-white border border-slate-600 rounded-lg p-4 pr-10 appearance-none focus:border-blue-500 focus:outline-none"
                    >
                      <option value="">{position}</option>
                      {currentQuestion.options.map((option, optIndex) => {
                        const isSelectedElsewhere = Object.entries(answers[currentQuestion.id] || {})
                          .some(([key, val]) => parseInt(key) !== posIndex && val === option);

                        return (
                          <option key={optIndex} value={option} disabled={isSelectedElsewhere}>
                            {option}
                          </option>
                        );
                      })}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleAnswer(currentQuestion.id, option)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                      answers[currentQuestion.id] === option
                        ? 'border-blue-500 bg-blue-500/20 text-white'
                        : 'border-slate-600 bg-slate-700/50 hover:border-slate-500 text-gray-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{option}</span>
                      {answers[currentQuestion.id] === option && (
                        <CheckCircle className="w-5 h-5 text-blue-400" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-between space-x-4">
            <button
              onClick={prevStep}
              className="w-1/2 bg-slate-600 hover:bg-slate-700 text-white font-bold py-4 px-6 rounded-lg transition duration-200 text-lg"
            >
              ← Back
            </button>

            <button
              onClick={nextStep}
              disabled={!isCurrentQuestionAnswered()}
              className={`w-1/2 font-bold py-4 px-6 rounded-lg transition duration-200 text-lg ${
                isCurrentQuestionAnswered()
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-slate-600 text-gray-400 cursor-not-allowed'
              }`}
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Email Collection Page
  if (currentStep === quizData.length + 1) {
    return (
      <div
        className="min-h-screen bg-cover bg-center relative flex items-center justify-center p-4"
        style={{ backgroundImage: `url(${backgroundImage})` }}
      >
        <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 max-w-md w-full border border-slate-700">
          <img src={ferrariLogo} alt="Ferrari Logo" className="w-42 mx-auto mb-6" />

          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white mb-4">Thanks for participating! Good luck!</h2>
            <div className="w-16 h-1 bg-blue-500 mx-auto mb-6"></div>
            <p className="text-gray-300 mb-6">
              One last step: Please give us your email address to contact you in case you win...
            </p>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className={`w-full bg-slate-700 text-white border rounded-lg p-4 focus:outline-none mb-2 ${
                submitError ? 'border-red-500' : 'border-slate-600 focus:border-blue-500'
              }`}
            />
            
            {submitError && (
              <p className="text-red-400 text-sm mb-4">{submitError}</p>
            )}
          </div>

          {/* Interested Checkbox */}
          <div className="flex items-start space-x-2 mb-4 text-left">
            <input
              id="interested"
              type="checkbox"
              checked={interested}
              onChange={(e) => setInterested(e.target.checked)}
              className="mt-1 h-4 w-4 text-blue-600 bg-slate-700 border-slate-600 rounded"
            />
            <label htmlFor="interested" className="text-sm text-gray-300">
              I'm interested in learning about HCLSoftware and its products
            </label>
          </div>

          <button
            onClick={submitQuiz}
            disabled={!isValidEmail(email) || isSubmitting}
            className={`w-full font-bold py-4 px-8 rounded-lg transition duration-200 text-lg flex items-center justify-center ${
              isValidEmail(email) && !isSubmitting
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-600 text-gray-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              'Finish'
            )}
          </button>
        </div>
      </div>
    );
  }

  // Thank You Page with Confetti
  return (
    <div
      className="min-h-screen bg-cover bg-center relative flex items-center justify-center p-4 overflow-hidden"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-40">
          <style jsx>{`
            @keyframes confetti-fall {
              0% { transform: translateY(-10px) translateX(var(--x-start)) rotate(0deg) scale(var(--scale)); opacity: 1; }
              100% { transform: translateY(100vh) translateX(var(--x-end)) rotate(var(--rotation)) scale(0.3); opacity: 0; }
            }
            .confetti-piece {
              position: absolute; width: 8px; height: 8px; border-radius: 2px;
              animation: confetti-fall var(--duration) ease-in-out var(--delay) forwards;
            }
          `}</style>
          {generateConfetti().map((piece) => (
            <div
              key={piece.id}
              className="confetti-piece"
              style={{
                backgroundColor: piece.color,
                '--x-start': `${piece.xStart}vw`,
                '--x-end': `${piece.xEnd}vw`,
                '--rotation': `${piece.rotation}deg`,
                '--scale': piece.scale,
                '--duration': `${piece.duration}s`,
                '--delay': `${piece.delay}s`,
                left: '0', top: '0',
              }}
            />
          ))}
        </div>
      )}
      
      <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8 max-w-md w-full text-center border border-slate-700">
        {/* Brand Header */}
        <img src={ferrariLogo} alt="Ferrari Logo" className="w-42 mx-auto mb-6" />

        <div className="mb-6">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">🎉 Quiz Completed!</h2>
          <p className="text-gray-300">Thank you for participating! We'll contact you if you win the Ferrari prizes.</p>
        </div>

        <button
          onClick={resetQuiz}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-8 rounded-lg transition duration-200"
        >
          Take Quiz Again
        </button>
      </div>
    </div>
  );
};

export default FerrariQuiz;