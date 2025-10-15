'use server';
/**
 * @fileOverview An AI tool to generate a preview for various types of documents.
 *
 * - generateDocumentPreview - A function that handles the document preview generation process.
 * - GenerateDocumentInput - The input type for the function.
 * - GenerateDocumentOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateDocumentInputSchema, documentTypes } from '@/lib/document-types';
import type { GenerateDocumentInput } from '@/lib/document-types';

const GenerateDocumentPreviewOutputSchema = z.object({
  title: z.string().describe("The title of the generated document."),
  content: z.string().describe('The full content of the generated document, formatted as plain text with newline characters for paragraphs.'),
});
export type GenerateDocumentPreviewOutput = z.infer<typeof GenerateDocumentPreviewOutputSchema>;

export async function generateDocumentPreview(input: GenerateDocumentInput): Promise<GenerateDocumentPreviewOutput> {
  return documentPreviewFlow(input);
}

const documentPreviewFlow = ai.defineFlow(
  {
    name: 'documentPreviewFlow',
    inputSchema: GenerateDocumentInputSchema,
    outputSchema: GenerateDocumentPreviewOutputSchema,
  },
  async (input) => {
      const selectedDocument = documentTypes[input.documentType];
      const { name: documentName, description: documentDescription } = selectedDocument;

      const prompt = `You are an AI assistant specialized in generating professional and legally sound documents. Your task is to create a document based on the user's request.

        Document Type: ${documentName}
        Description: ${documentDescription}
        Language to generate document in: ${input.language}
        
        The user has provided the following information:
        ${JSON.stringify(input.customFields, null, 2)}

        Please generate the full text for this document in ${input.language}. The output should be a complete document ready for preview. It should include a title and the full body of the text. The content should be plain text, with paragraphs separated by a single newline character ('\n').
        Ensure the language is professional and appropriate for the specified document type.
        For contracts, include standard legal clauses where appropriate. For certificates, use formal and official language.
        If the custom fields include a 'repertoriumEntries' array, format it as a simple text-based table in the document content for preview purposes.
        Return the result as a JSON object with 'title' and 'content' fields.
    `;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: GenerateDocumentPreviewOutputSchema,
      },
    });

    const output = llmResponse.output;
    if (!output) {
      throw new Error('Failed to generate document content.');
    }
    return output;
  }
);
