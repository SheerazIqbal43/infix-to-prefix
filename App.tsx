import React, { useState, useMemo } from 'react';
import { ConversionStep } from './types';
import { generateInfixToPrefixSteps } from './services/conversion';

// --- Reusable UI Components (defined outside main App to avoid re-creation on render) ---

// Helper function for syntax highlighting
const getCharClass = (token: string): string => {
  if (/^[a-zA-Z0-9]+$/.test(token)) return 'text-green-400'; // Operands
  if (/^[\+\-\*\/\^]$/.test(token)) return 'text-red-400'; // Operators
  if (/^[\(\)]$/.test(token)) return 'text-emerald-400'; // Parentheses
  return 'text-gray-200'; // Default
};


interface ExpressionViewProps {
  title: string;
  expression: string[];
  highlightIndex: number;
}

const ExpressionView: React.FC<ExpressionViewProps> = ({ title, expression, highlightIndex }) => (
  <div className="bg-gray-800 p-4 rounded-lg shadow-inner">
    <h3 className="text-sm font-bold text-emerald-300 mb-3 tracking-wider uppercase">{title}</h3>
    <div className="flex flex-wrap gap-1 bg-gray-900 p-3 rounded-md min-h-[56px] items-center">
      {expression.map((token, index) => {
        const isHighlighted = index === highlightIndex;
        const colorClass = getCharClass(token);
        return (
          <div
            key={index}
            className={`h-10 flex items-center justify-center font-mono text-lg rounded transition-all duration-300 px-3 ${
              isHighlighted
                ? 'bg-red-600 text-white border-2 border-red-400 scale-110 animate-pulse'
                : `bg-gray-700 border border-gray-600 ${colorClass}`
            }`}
          >
            {token}
          </div>
        )
      })}
    </div>
  </div>
);

interface StackViewProps {
  title: string;
  items: string[];
}

const StackView: React.FC<StackViewProps> = ({ title, items }) => (
  <div className="bg-gray-800 p-4 rounded-lg shadow-inner">
    <h3 className="text-sm font-bold text-emerald-300 mb-3 tracking-wider uppercase">{title}</h3>
    <div className="flex flex-col-reverse space-y-1 space-y-reverse bg-gray-900 p-3 rounded-md min-h-[200px] w-40 mx-auto">
      {items.map((item, index) => (
        <div
          key={index}
          className={`w-full h-10 flex items-center justify-center font-mono text-lg rounded border transition-all duration-300 px-3 truncate ${
            index === items.length - 1
              ? 'bg-emerald-700 text-white border-emerald-500 animate-pulse'
              : `bg-gray-700 border-gray-600 ${getCharClass(item)}`
          }`}
        >
          {item}
        </div>
      ))}
    </div>
  </div>
);

// --- Main Application Component ---

const App: React.FC = () => {
  const [infixExpression, setInfixExpression] = useState<string>('(A1+25)*C-(D-E10)^(F+G)');
  const [steps, setSteps] = useState<ConversionStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const EXAMPLES = [
    'A+B*C',
    '(A+B)*C',
    '10*B+C/2',
    'A*(B+C/D)-E',
    '(A1+B2^C)*D-E^F12'
  ];

  const handleConvert = () => {
    const expression = infixExpression.trim();
    if (!expression) {
        setError("Expression cannot be empty.");
        setSteps([]);
        return;
    }
    
    const { steps: generatedSteps, error: conversionError } = generateInfixToPrefixSteps(expression);
    if (conversionError) {
        let finalError = conversionError;
        if (conversionError.includes("invalid characters")) {
            finalError = "Invalid characters detected. Please use only letters (A-Z, a-z), numbers (0-9), and the operators: +, -, *, /, ^, (, ).";
        }
        setError(finalError);
        setSteps([]);
    } else {
        setSteps(generatedSteps);
        setCurrentStepIndex(0);
        setError(null);
    }
  };
  
  const handleReset = () => {
    setSteps([]);
    setCurrentStepIndex(0);
    setError(null);
    setIsCopied(false);
  };
  
  const handleExampleClick = (example: string) => {
    setInfixExpression(example);
    handleReset();
  };

  const handleCopyToClipboard = () => {
    if (currentStep?.finalPrefix) {
        navigator.clipboard.writeText(currentStep.finalPrefix).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2500); // Reset after 2.5 seconds
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    }
  };

  const currentStep = useMemo(() => steps[currentStepIndex], [steps, currentStepIndex]);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-600">
            Infix to Prefix
          </h1>
          <p className="mt-2 text-lg text-gray-400">Created by: Sheeraz Iqbal</p>
        </header>

        <main className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
          {/* Input Section */}
          <section className="mb-6">
            <h2 className="text-2xl font-bold text-emerald-300 mb-4">1. Enter Infix Expression</h2>
            <div className="flex flex-col sm:flex-row gap-4 items-center">
              <input
                type="text"
                value={infixExpression}
                onChange={(e) => {
                    setInfixExpression(e.target.value);
                    if(steps.length > 0) handleReset();
                }}
                placeholder="e.g., (A+B)*C"
                className="flex-grow w-full bg-gray-900 border-2 border-gray-700 rounded-lg px-4 py-3 text-lg font-mono focus:border-emerald-500 focus:ring focus:ring-emerald-500 focus:ring-opacity-50 transition"
                aria-label="Infix Expression Input"
              />
              <button
                onClick={handleConvert}
                className="w-full sm:w-auto bg-emerald-600 text-white font-bold px-8 py-3 rounded-lg hover:bg-emerald-700 active:bg-emerald-800 transition-transform transform hover:scale-105"
              >
                Convert
              </button>
            </div>
             <div className="mt-4">
                <p className="text-sm text-gray-400 mb-2">Or try an example:</p>
                <div className="flex flex-wrap gap-2">
                    {EXAMPLES.map(ex => (
                        <button key={ex} onClick={() => handleExampleClick(ex)} className="bg-gray-700 text-gray-300 px-3 py-1 rounded-md text-sm font-mono hover:bg-emerald-800 hover:text-white transition">
                            {ex}
                        </button>
                    ))}
                </div>
            </div>
            {error && <p role="alert" className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg border border-red-700">{error}</p>}
          </section>

          {/* Visualization Section */}
          {steps.length > 0 && currentStep && (
            <section className="mt-8 pt-6 border-t border-gray-700">
                <h2 className="text-2xl font-bold text-emerald-300 mb-4 text-center">2. Step-by-Step Visualization</h2>
                
                {/* Controls */}
                <div className="flex justify-center items-center gap-4 mb-6 p-3 bg-gray-900/70 rounded-lg">
                    <button onClick={() => setCurrentStepIndex(i => Math.max(0, i - 1))} disabled={currentStepIndex === 0} className="px-6 py-2 bg-gray-600 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500 transition">Previous</button>
                    <span className="font-mono text-lg text-gray-300" aria-live="polite">Step {currentStepIndex + 1} / {steps.length}</span>
                    <button onClick={() => setCurrentStepIndex(i => Math.min(steps.length - 1, i + 1))} disabled={currentStepIndex === steps.length - 1} className="px-6 py-2 bg-gray-600 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-500 transition">Next</button>
                    <button onClick={handleReset} className="px-6 py-2 bg-red-600 rounded-lg font-semibold hover:bg-red-700 transition">Reset</button>
                </div>

                {/* Explanation */}
                <div className="bg-gray-900 p-4 rounded-lg mb-6 text-center shadow-lg border border-emerald-800">
                    <p className="text-emerald-200 text-lg" aria-live="assertive">{currentStep.explanation}</p>
                </div>

                {/* Visuals */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-center">
                    <ExpressionView title="Input (Reversed & Processed)" expression={currentStep.inputState} highlightIndex={currentStep.inputIndex} />
                    <StackView title="Operator Stack" items={currentStep.stackState} />
                    <ExpressionView title="Result (Intermediate Postfix)" expression={currentStep.outputState} highlightIndex={-1} />
                </div>
                
                {/* Final Result */}
                {currentStep.finalPrefix && (
                    <div className="mt-8 text-center bg-gradient-to-r from-emerald-800 to-green-800 p-6 rounded-xl shadow-2xl border-2 border-emerald-500">
                        <h3 className="text-2xl font-bold text-white mb-2">Conversion Complete!</h3>
                        <p className="text-gray-200 mb-4">Final Prefix Expression:</p>
                        <div className="flex justify-center items-center gap-4">
                           <p className="text-4xl font-extrabold font-mono text-yellow-300 tracking-widest bg-gray-900 inline-block px-6 py-3 rounded-lg">
                                {currentStep.finalPrefix}
                            </p>
                            <button 
                                onClick={handleCopyToClipboard}
                                className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${isCopied ? 'bg-green-600 text-white' : 'bg-gray-600 text-gray-200 hover:bg-gray-500'}`}
                                aria-label="Copy prefix expression to clipboard"
                            >
                                {isCopied ? 'Copied!' : 'Copy'}
                            </button>
                        </div>
                    </div>
                )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;