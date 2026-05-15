export interface ScoreResult {
  score: number;
  totalChars: number;
  correctChars: number;
  accuracy: number;
  penalties: number;
  isPerfect: boolean;
}

export function calculateScore(original: string, input: string): ScoreResult {
  const totalChars = original.length;
  let correctChars = 0;
  
  // Calculate character matches
  for (let i = 0; i < Math.min(original.length, input.length); i++) {
    if (original[i] === input[i]) {
      correctChars++;
    }
  }

  const accuracy = totalChars > 0 ? (correctChars / totalChars) * 100 : 0;
  
  // Base score 150 for perfect
  // Penalty: -10 points for each wrong character, minimum 0
  const penalties = (totalChars - correctChars) * 10;
  const score = Math.max(0, 150 - penalties);
  
  return {
    score,
    totalChars,
    correctChars,
    accuracy,
    penalties,
    isPerfect: correctChars === totalChars && input.length === original.length
  };
}
