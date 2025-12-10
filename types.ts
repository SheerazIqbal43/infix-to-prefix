export interface ConversionStep {
  id: number;
  explanation: string;
  inputState: string[];
  inputIndex: number;
  stackState: string[];
  outputState: string[];
  finalPrefix?: string;
}
