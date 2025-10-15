
'use server';
/**
 * @fileOverview An AI tool to generate various types of documents.
 *
 * - generateDocument - A function that handles the document generation process.
 * - GenerateDocumentInput - The input type for the generateDocument function.
 * - GenerateDocumentOutput - The return type for the generateDocument function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { GenerateDocumentInputSchema, documentTypes } from '@/lib/document-types';

export type { GenerateDocumentInput } from '@/lib/document-types';


const GenerateDocumentOutputSchema = z.object({
  title: z.string().describe("The title of the generated document."),
  content: z.string().describe('The full content of the generated document, formatted and ready for a DOCX file. For repertorium, this should be just the introductory text, not the table itself.'),
});
export type GenerateDocumentOutput = z.infer<typeof GenerateDocumentOutputSchema>;

export async function generateDocument(input: GenerateDocumentInput): Promise<GenerateDocumentOutput> {
  return documentGeneratorFlow(input);
}

const templates: Record<keyof typeof documentTypes, string> = {
    workContract: `
        EMPLOYMENT AGREEMENT

        This Employment Agreement (the "Agreement") is made and entered into as of {{startDate}} (the "Effective Date"),

        BETWEEN:

        {{companyName}}, a company organized and existing under the laws of [Company's Jurisdiction], with its principal office located at [Company's Full Address] (the "Company").

        AND:

        {{employeeName}}, an individual residing at [Employee's Full Address] (the "Employee").

        RECITALS

        WHEREAS, the Company is engaged in the business of [Description of Company's Business] and desires to employ the Employee in the capacity of {{jobTitle}}; and

        WHEREAS, the Employee desires to be employed by the Company in such capacity and agrees to perform the duties and responsibilities associated with this position on the terms and conditions set forth in this Agreement.

        NOW, THEREFORE, in consideration of the mutual covenants and promises contained herein, the parties agree as follows:

        1. EMPLOYMENT AND DUTIES
        1.1. Position: The Company hereby employs the Employee as {{jobTitle}}. The Employee shall report to [Manager/Department] or such other person as the Company may designate from time to time.
        1.2. Duties: The Employee's duties shall include, but not be limited to, [Detailed description of duties and responsibilities]. The Employee shall devote their full professional time and attention to the performance of these duties.

        2. COMPENSATION AND BENEFITS
        2.1. Salary: As compensation for the services rendered, the Company shall pay the Employee an annual gross salary of {{salary}}, payable in regular installments in accordance with the Company's standard payroll practices.
        2.2. Benefits: The Employee shall be eligible to participate in any employee benefit plans, such as health insurance, retirement plans, and paid time off, that the Company may offer to its employees, subject to the terms and conditions of such plans.

        3. TERM AND TERMINATION
        3.1. Term: This Agreement shall commence on the Effective Date and shall continue until terminated by either party.
        3.2. Termination for Cause: Either party may terminate this Agreement for cause upon material breach of this Agreement by the other party, subject to a [Number] day written notice and opportunity to cure.
        3.3. Termination without Cause: The Company may terminate this Agreement without cause upon [Number] days' written notice to the Employee. The Employee may terminate this Agreement without cause upon [Number] days' written notice to the Company.

        4. CONFIDENTIALITY
        The Employee acknowledges that they will have access to confidential information of the Company. The Employee agrees to not disclose or use such information for any purpose other than the performance of their duties under this Agreement, both during and after their employment.

        5. GOVERNING LAW
        This Agreement shall be governed by and construed in accordance with the laws of [Governing Jurisdiction].

        IN WITNESS WHEREOF, the parties have executed this Agreement as of the Effective Date.


        COMPANY:
        _________________________
        By: [Authorized Signatory Name]
        Title: [Authorized Signatory Title]


        EMPLOYEE:
        _________________________
        {{employeeName}}
    `,
    repertorium: `
        REPERTORIUM OF SWORN TRANSLATOR

        Name of Translator: {{translatorName}}
        Official Registration Number: [Translator's Official Number]
        Year: {{year}}

        This document constitutes the official repertorium (log book) of sworn translations performed during the specified year, in compliance with applicable regulations.
    `,
    translationCertificate: `
        CERTIFICATE OF ACCURATE TRANSLATION

        I, the undersigned, {{translatorName}}, residing at {{location}}, do hereby certify that I am a sworn translator, fluent in the {{sourceLanguage}} and {{targetLanguage}} languages, and officially registered under [Official Registration Number, if applicable].

        I further certify that the attached document, titled "{{documentTitle}}", is a true, complete, and accurate translation of the original source document provided to me, which was written in the {{sourceLanguage}} language. To the best of my knowledge and ability, the translation faithfully renders the meaning and intent of the original text.

        This certification is made without any warranty as to the authenticity of the original document, which I have not independently verified.

        IN WITNESS WHEREOF, I have hereunto set my hand and official seal on this date: {{date}}.

        _________________________
        Signature of Translator

        {{translatorName}}
        [Translator's Credentials, e.g., Sworn Translator for the Court of Appeals]
        [Contact Information]
    `,
};


const documentGeneratorFlow = ai.defineFlow(
  {
    name: 'documentGeneratorFlow',
    inputSchema: GenerateDocumentInputSchema,
    outputSchema: GenerateDocumentOutputSchema,
  },
  async (input) => {
      const selectedDocument = documentTypes[input.documentType];
      const { name: documentName } = selectedDocument;
      
      const template = templates[input.documentType];

      const prompt = `You are an AI assistant that populates document templates. Your task is to take a template and fill in the placeholders with the provided user data.

        IMPORTANT: You MUST NOT alter the structure, formatting, or any static text of the template. Only replace the placeholders (e.g., {{placeholderName}}) with the corresponding data from the "User-Provided Information" JSON object. If a field in the JSON is empty or a placeholder is not present in the user data (like [Company's Jurisdiction]), leave the placeholder in the final document as-is (e.g., "[Company's Jurisdiction]").

        Document Type to Generate: ${documentName}
        Language for Output: ${input.language}
        
        Template:
        ---
        ${template}
        ---
        
        User-Provided Information:
        ---
        ${JSON.stringify(input.customFields, null, 2)}
        ---

        Now, generate the full document content in the specified language by filling in the template. The output should be a JSON object with 'title' and 'content' fields. The 'title' should be appropriate for the document type.
        For the 'repertorium' type, the 'content' field should ONLY contain the introductory text as defined in the template.
    `;

    const llmResponse = await ai.generate({
      prompt: prompt,
      output: {
        schema: GenerateDocumentOutputSchema,
      },
    });

    const output = llmResponse.output;
    if (!output) {
      throw new Error('Failed to generate document content.');
    }
    return output;
  }
);
