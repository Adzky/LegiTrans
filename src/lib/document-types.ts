import { z } from 'zod';

export const documentTypes = {
    workContract: {
        name: 'Work Contract',
        description: 'A standard employment contract between an employer and an employee.',
        schema: z.object({
            companyName: z.string().min(1, "Company name is required.").describe("The name of the company hiring the employee."),
            employeeName: z.string().min(1, "Employee name is required.").describe("The full name of the employee."),
            jobTitle: z.string().min(1, "Job title is required.").describe("The employee's job title."),
            startDate: z.string().min(1, "Start date is required.").describe("The start date of the employment (e.g., 'January 1, 2024')."),
            salary: z.string().min(1, "Salary is required.").describe("The salary, including currency and payment frequency (e.g., '$50,000 per year')."),
        })
    },
    repertorium: {
        name: 'Translator Repertorium',
        description: 'A repertorium (log book) for a sworn translator to record their official translations.',
        schema: z.object({
            translatorName: z.string().min(1, "Translator name is required.").describe("The sworn translator's full name."),
            year: z.string().min(1, "Year is required.").describe("The year the repertorium is for."),
            repertoriumEntries: z.array(z.object({
                number: z.string().describe("The entry number."),
                date: z.string().describe("The date of the translation."),
                document: z.string().describe("The name or type of the document translated."),
                language: z.string().describe("The language pair (e.g., 'English to Spanish')."),
                client: z.string().describe("The name of the client."),
            })).describe("An array of log book entries for the repertorium.")
        })
    },
    translationCertificate: {
        name: 'Translation Certificate',
        description: 'A certificate to accompany a sworn translation, attesting to its accuracy.',
        schema: z.object({
            translatorName: z.string().min(1, "Translator name is required.").describe("The sworn translator's full name."),
            sourceLanguage: z.string().min(1, "Source language is required.").describe("The source language of the document."),
            targetLanguage: z.string().min(1, "Target language is required.").describe("The target language of the translation."),
            documentTitle: z.string().min(1, "Document title is required.").describe("The title or a brief description of the translated document."),
            date: z.string().min(1, "Date is required.").describe("The date of the certification (e.g., 'January 1, 2024')."),
            location: z.string().min(1, "Location is required.").describe("The city and country where the certification is made."),
        })
    },
};

export const GenerateDocumentInputSchema = z.object({
  documentType: z.custom<keyof typeof documentTypes>().describe("The type of document to generate."),
  language: z.string().min(1, "Language is required.").describe("The desired language for the generated document."),
  customFields: z.record(z.any()).describe("A JSON object containing the custom fields for the selected document type."),
});

export type GenerateDocumentInput = z.infer<typeof GenerateDocumentInputSchema>;
