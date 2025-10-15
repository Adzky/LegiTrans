'use server';

import type {
  PaymentPredictionInput,
  PaymentPredictionOutput,
} from './pricing';
import { calculatePrice } from './pricing';
import { countWords, type WordCountOutput } from '@/ai/flows/word-count';
import type { WordCountInput } from '@/lib/word-count-types';


export async function getPaymentPrediction(
  input: PaymentPredictionInput
): Promise<PaymentPredictionOutput> {
  try {
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const result = calculatePrice(input);
    return result;
  } catch (error) {
    console.error('Error getting payment prediction:', error);
    throw new Error('Failed to get payment prediction.');
  }
}

export async function getWordCount(input: WordCountInput): Promise<WordCountOutput> {
    try {
        const result = await countWords(input);
        return result;
    } catch (error) {
        console.error('Error getting word count:', error);
        throw new Error('Failed to get word count from AI.');
    }
}
