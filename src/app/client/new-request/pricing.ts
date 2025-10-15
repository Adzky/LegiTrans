export interface PaymentPredictionInput {
  wordCount: number;
  documentType: string;
  sourceLanguage: string;
  targetLanguage: string;
}

export interface PaymentPredictionOutput {
  predictedPayment: number;
  currency: string;
  reasoning: string;
}

const BASE_RATE_PER_WORD = 0.1;
const CURRENCY = 'USD';

const DOCUMENT_TYPE_MULTIPLIERS: Record<string, number> = {
  General: 1.0,
  Technical: 1.2,
  Legal: 1.5,
  Medical: 1.5,
};

const LANGUAGE_PAIR_MULTIPLIERS: Record<string, number> = {
  'English-Spanish': 1.0,
  'Spanish-English': 1.0,
  'English-French': 1.1,
  'French-English': 1.1,
  'English-German': 1.2,
  'German-English': 1.2,
  'English-Japanese': 1.8,
  'Japanese-English': 1.8,
};

export function calculatePrice(
  input: PaymentPredictionInput
): PaymentPredictionOutput {
  const { wordCount, documentType, sourceLanguage, targetLanguage } = input;

  const docTypeMultiplier = DOCUMENT_TYPE_MULTIPLIERS[documentType] || 1.0;
  const langPairKey = `${sourceLanguage}-${targetLanguage}`;
  const langPairMultiplier = LANGUAGE_PAIR_MULTIPLIERS[langPairKey] || 1.3; // Default for other pairs

  const predictedPayment =
    wordCount * BASE_RATE_PER_WORD * docTypeMultiplier * langPairMultiplier;

  const reasoning = `Price calculated based on ${wordCount} words, a document type of "${documentType}" (x${docTypeMultiplier}), and language pair ${langPairKey} (x${langPairMultiplier}).`;

  return {
    predictedPayment: Math.max(predictedPayment, 5.0), // Ensure a minimum price
    currency: CURRENCY,
    reasoning,
  };
}
