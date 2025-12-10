import { ConversionStep } from '../types';

const precedence = (op: string): number => {
  switch (op) {
    case '+':
    case '-':
      return 1;
    case '*':
    case '/':
      return 2;
    case '^':
      return 3;
    default:
      return -1;
  }
};

const isOperand = (token: string): boolean => {
  return !/[\+\-\*\/\^\(\)]/.test(token);
};

const tokenize = (expression: string): string[] => {
  const tokens = expression.replace(/\s+/g, '').match(/([a-zA-Z0-9]+|[\+\-\*\/\^\(\)])/g);
  return tokens || [];
};


export const generateInfixToPrefixSteps = (expression: string): { steps: ConversionStep[]; error?: string } => {
  const steps: ConversionStep[] = [];
  let stepCounter = 0;

  const tokens = tokenize(expression);
  if (tokens.length === 0 && expression.trim().length > 0) {
      return { steps: [], error: "Expression contains invalid characters or structure." };
  }
  const reconstituted = tokens.join('');
  if (reconstituted !== expression.replace(/\s+/g, '')) {
       return { steps: [], error: "Expression contains invalid characters or structure." };
  }


  const openParenCount = tokens.filter(t => t === '(').length;
  const closeParenCount = tokens.filter(t => t === ')').length;
  if (openParenCount !== closeParenCount) {
    return { steps: [], error: "Mismatched parentheses." };
  }


  // Step 1: Reverse the infix token array
  const reversedTokens = [...tokens].reverse();
  
  // Step 2: Swap parentheses in the reversed token array
  const processedTokens = reversedTokens.map(token => {
    if (token === '(') return ')';
    if (token === ')') return '(';
    return token;
  });


  steps.push({
    id: stepCounter++,
    explanation: `Start. The infix expression is tokenized, reversed, and parentheses are swapped. Processing new token stream: ${processedTokens.join(' ')}`,
    inputState: processedTokens,
    inputIndex: -1,
    stackState: [],
    outputState: [],
  });

  const stack: string[] = [];
  const postfixOutput: string[] = [];

  for (let i = 0; i < processedTokens.length; i++) {
    const token = processedTokens[i];

    if (isOperand(token)) {
      postfixOutput.push(token);
      steps.push({
        id: stepCounter++,
        explanation: `Scanned token '${token}'. It's an operand, so it's added to the Postfix output.`,
        inputState: processedTokens,
        inputIndex: i,
        stackState: [...stack],
        outputState: [...postfixOutput],
      });
    } else if (token === '(') {
      stack.push(token);
      steps.push({
        id: stepCounter++,
        explanation: `Scanned token '('. It's an opening parenthesis, so it's pushed onto the stack.`,
        inputState: processedTokens,
        inputIndex: i,
        stackState: [...stack],
        outputState: [...postfixOutput],
      });
    } else if (token === ')') {
      let explanation = `Scanned token ')'. Popping from stack and adding to Postfix output until an '(' is found.`;
      let poppedOps = '';
      while (stack.length > 0 && stack[stack.length - 1] !== '(') {
        const popped = stack.pop()!;
        postfixOutput.push(popped);
        poppedOps += `'${popped}' `;
      }
      if (poppedOps) {
          explanation += ` Popped: ${poppedOps.trim()}.`;
      }
      if (stack.length > 0) {
        stack.pop(); // Pop the '('
        explanation += ` Finally, discarded the matching '('.`;
      }
      steps.push({
        id: stepCounter++,
        explanation,
        inputState: processedTokens,
        inputIndex: i,
        stackState: [...stack],
        outputState: [...postfixOutput],
      });
    } else { // Operator
      let explanation = `Scanned token '${token}'. It's an operator. `;
      let poppedOps = '';
      while (
        stack.length > 0 &&
        stack[stack.length - 1] !== '(' &&
        (precedence(token) < precedence(stack[stack.length - 1]) || 
         (precedence(token) === precedence(stack[stack.length - 1]) && token !== '^')) // handle associativity
      ) {
        const popped = stack.pop()!;
        postfixOutput.push(popped);
        poppedOps += `'${popped}' `;
      }
      if (poppedOps) {
        explanation += `Stack top has higher/equal precedence. Popped ${poppedOps.trim()} and added to Postfix.`;
      }
      stack.push(token);
      explanation += ` Pushed '${token}' onto the stack.`
      steps.push({
        id: stepCounter++,
        explanation,
        inputState: processedTokens,
        inputIndex: i,
        stackState: [...stack],
        outputState: [...postfixOutput],
      });
    }
  }

  let finalExplanation = "Finished scanning tokens. Popping all remaining operators from the stack and adding to the Postfix output.";
  let finalPoppedOps = '';

  while (stack.length > 0) {
    const popped = stack.pop()!;
    postfixOutput.push(popped);
    finalPoppedOps += `'${popped}' `;
  }
  if(finalPoppedOps) {
    finalExplanation += ` Popped: ${finalPoppedOps.trim()}.`
  } else {
    finalExplanation = "Finished scanning tokens. Stack is empty, nothing to pop."
  }

  steps.push({
    id: stepCounter++,
    explanation: finalExplanation,
    inputState: processedTokens,
    inputIndex: processedTokens.length,
    stackState: [...stack],
    outputState: [...postfixOutput],
  });

  const prefixResult = [...postfixOutput].reverse().join('');
  steps.push({
    id: stepCounter++,
    explanation: `The intermediate Postfix string is '${postfixOutput.join(' ')}'. Reversing this gives the final Prefix expression.`,
    inputState: processedTokens,
    inputIndex: processedTokens.length,
    stackState: [],
    outputState: [...postfixOutput],
    finalPrefix: prefixResult,
  });

  return { steps };
};
