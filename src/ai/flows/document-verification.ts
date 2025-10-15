
'use server';

/**
 * @fileOverview An AI tool to detect subtle semantic variations between source and target documents.
 *
 * - verifyDocument - A function that handles the document verification process.
 * - VerifyDocumentInput - The input type for the verifyDocument function.
 * - VerifyDocumentOutput - The return type for the verifyDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyDocumentInputSchema = z.object({
  sourceDocument: z
    .string()
    .describe(
      "The content of the source document, as a data URI."
    ),
  targetDocument: z
    .string()
    .describe(
      "The content of the target document, as a data URI."
    ),
  sourceWordCount: z.number().describe("The word count of the source document."),
  targetWordCount: z.number().describe("The word count of the target document."),
  language: z.string().describe('The language of the documents being compared.'),
});


export type VerifyDocumentInput = z.infer<typeof VerifyDocumentInputSchema>;

const VerifyDocumentOutputSchema = z.object({
  discrepancies: z.array(
    z.object({
      sourceText: z.string().describe('The relevant text from the original document.'),
      targetText: z.string().describe('The corresponding text from the comparison document that is different.'),
      reason: z.string().describe('A detailed explanation of the discrepancy (e.g., "The date was altered," "This clause was omitted," "The phrasing was changed to alter the meaning.").'),
      suggestedRevision: z.string().optional().describe('A suggested revision for the comparison text to match the original.'),
    })
  ).describe('An array of discrepancies found between the two documents.'),
});

export type VerifyDocumentOutput = z.infer<typeof VerifyDocumentOutputSchema>;

export async function verifyDocument(input: VerifyDocumentInput): Promise<VerifyDocumentOutput> {
  return verifyDocumentFlow(input);
}

const verifyDocumentPrompt = ai.definePrompt({
  name: 'verifyDocumentPrompt',
  input: {schema: VerifyDocumentInputSchema},
  output: {schema: VerifyDocumentOutputSchema},
  prompt: `You are a forensic document analyst. Your task is to meticulously compare two versions of a document and identify any differences that could indicate falsification or tampering.

  The user has provided two documents and specified their language.

  - Document Language: {{{language}}}
  - Original Document Word Count: {{{sourceWordCount}}}
  - Comparison Document Word Count: {{{targetWordCount}}}

  Here is your two-step process:

  **Step 1: Full Text Extraction**
  First, extract the complete and full text from the original document and the comparison document provided as data URIs. Do not summarize or skip any part. You must work with the full content of both.

  - Original Document for Extraction:
  {{media url=sourceDocument}}

  - Comparison Document for Extraction:
  {{media url=targetDocument}}

  **Step 2: Forensic Comparison**
  Now, using the full text you extracted in Step 1, compare the text from the original document to the text from the comparison document. Your goal is to find any meaningful differences, such as:
  - Changed dates, names, amounts, or other key data.
  - Added or omitted words, sentences, or entire clauses.
  - Altered phrasing that changes the legal or practical meaning of a sentence.
  - Any other discrepancy that suggests one document has been tampered with.

  For each discrepancy found, provide the following:
  1.  **sourceText**: The specific text snippet from the original document.
  2.  **targetText**: The corresponding, altered text snippet from the comparison document.
  3.  **reason**: A clear explanation of why this is a potential issue (e.g., "The effective date was changed from 2023 to 2024," "A liability clause was removed," "The payment amount was altered.").
  
  Return the final result as a JSON object that adheres to the VerifyDocumentOutputSchema. If there are no discrepancies after your thorough analysis, return a JSON object with an empty "discrepancies" array.
  `,
});

const verifyDocumentFlow = ai.defineFlow(
  {
    name: 'verifyDocumentFlow',
    inputSchema: VerifyDocumentInputSchema,
    outputSchema: VerifyDocumentOutputSchema,
  },
  async input => {
    const {output} = await verifyDocumentPrompt(input);
    return output!;
  }
);
    
