
'use server';

import {
  verifyDocument,
  type VerifyDocumentInput,
  type VerifyDocumentOutput,
} from '@/ai/flows/document-verification';
import {
  countWords
} from '@/ai/flows/word-count';

export interface FileInput {
    dataUri: string;
    language: string;
}

export async function performVerification(
  source: FileInput,
  target: FileInput
): Promise<VerifyDocumentOutput> {
  
  try {
    // First, get word counts for both documents to use as part of the verification context
    const [sourceWordCountResult, targetWordCountResult] = await Promise.all([
        countWords({ document: source.dataUri, language: source.language }),
        countWords({ document: target.dataUri, language: target.language }),
    ]);

    const result = await verifyDocument({
      sourceDocument: source.dataUri,
      targetDocument: target.dataUri,
      sourceWordCount: sourceWordCountResult.wordCount,
      targetWordCount: targetWordCountResult.wordCount,
      language: source.language, // Both documents are in the same language
    });
    return result;
  } catch (error) {
    console.error('Error verifying document:', error);
    throw new Error('Failed to verify document due to an internal error.');
  }
}

    
