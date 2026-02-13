export interface TranscriptSegment {
  startTime: number;
  text: string;
}

export interface Module {
  id: string;
  title: string;
  duration: string;
  transcriptSegment: string;
  segments?: TranscriptSegment[];
  type: 'video' | 'simulation' | 'quiz';
  videoUrl?: string;
  quizData?: QuizQuestion[];
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string[];
}

export type SimulationScenario = 'healthy' | 'leak';

export enum SimulationState {
  IDLE = 'IDLE',
  BLEEDING = 'BLEEDING',
  MONITORING = 'MONITORING',
  SAFE = 'SAFE',
  FAIL = 'FAIL'
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}