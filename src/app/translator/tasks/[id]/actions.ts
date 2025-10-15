
'use server';

import {
  performVerification,
  type FileInput,
} from '@/app/document-verification/actions';
import type { VerifyDocumentOutput } from '@/ai/flows/document-verification';


export async function verifyTranslation(
  source: FileInput,
  target: FileInput
): Promise<VerifyDocumentOutput> {
  // Add a delay to simulate processing time
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  try {
    const result = await performVerification(source, target);
    return result;
  } catch (error) {
    console.error('Error verifying document:', error);
    throw new Error('Failed to verify document.');
  }
}

    