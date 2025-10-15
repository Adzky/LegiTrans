
'use server';
/**
 * @fileOverview An AI tool to count the words in a document.
 *
 * - countWords - A function that handles the word counting process.
 * - WordCountInput - The input type for the countWords function.
 * - WordCountOutput - The return type for the countWords function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { WordCountInputSchema } from '@/lib/word-count-types';
import type { WordCountInput } from '@/lib/word-count-types';


const WordCountOutputSchema = z.object({
  wordCount: z.number().describe('The total number of words in the document.'),
});
export type WordCountOutput = z.infer<typeof WordCountOutputSchema>;

export async function countWords(input: WordCountInput): Promise<WordCountOutput> {
  return wordCountFlow(input);
}

const wordCountFlow = ai.defineFlow(
  {
    name: 'wordCountFlow',
    inputSchema: WordCountInputSchema,
    outputSchema: WordCountOutputSchema,
  },
  async (input) => {
    const prompt = `You are a word counting expert. Count the number of words in the following document, which is in ${input.language}. Return only the total word count as a JSON object with a 'wordCount' key.

Document:
{{media url="${input.document}"}}
`;

    const llmResponse = await ai.generate({
        prompt: prompt,
        output: {
            schema: WordCountOutputSchema,
        },
    });

    const output = llmResponse.output;
    if (!output) {
        throw new Error('Failed to count words.');
    }
    return output;
  }
);
