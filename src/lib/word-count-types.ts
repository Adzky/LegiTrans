import { z } from 'zod';

export const WordCountInputSchema = z.object({
  document: z
    .string()
    .describe(
      "A document, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  language: z.string().describe('The language of the document.'),
});

export type WordCountInput = z.infer<typeof WordCountInputSchema>;
