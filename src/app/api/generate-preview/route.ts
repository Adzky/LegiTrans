import { NextResponse } from 'next/server';
import { generateDocumentPreview } from '@/ai/flows/document-preview';
import { documentTypes, GenerateDocumentInputSchema } from '@/lib/document-types';
import { z } from 'zod';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = GenerateDocumentInputSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: validation.error.formErrors },
        { status: 400 }
      );
    }

    const { documentType, customFields, language } = validation.data;
    
    // Validate customFields against the specific schema for the documentType
    const documentSchema = documentTypes[documentType].schema;
    const customFieldsValidation = documentSchema.safeParse(customFields);

    if (!customFieldsValidation.success) {
       return NextResponse.json(
        { error: `Invalid custom fields for document type: ${documentType}`, details: customFieldsValidation.error.formErrors },
        { status: 400 }
      );
    }

    const result = await generateDocumentPreview({
      documentType,
      customFields: customFieldsValidation.data,
      language,
    });
    
    return NextResponse.json(result);

  } catch (error) {
    console.error('Error in generate-preview API:', error);
    const errorMessage = error instanceof Error ? error.message : 'An internal server error occurred.';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
