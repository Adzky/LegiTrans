
'use client';

import { useState } from 'react';
import {
  Loader2,
  Sparkles,
  AlertCircle,
  CheckCircle,
  UploadCloud,
  File as FileIcon,
  Languages,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { performVerification, type FileInput } from './actions';
import type { VerifyDocumentOutput } from '@/ai/flows/document-verification';

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function DocumentVerificationPage() {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetFile, setTargetFile] = useState<File | null>(null);
  const [language, setLanguage] = useState('English');
  const [verificationResult, setVerificationResult] =
    useState<VerifyDocumentOutput | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const { toast } = useToast();

  const handleFileChange =
    (setter: (file: File | null) => void) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (file) {
        setter(file);
      }
    };

  const handleVerify = async () => {
    if (!sourceFile || !targetFile) {
      toast({
        variant: 'destructive',
        title: 'Missing Documents',
        description: 'Please upload both a source and a target document.',
      });
      return;
    }

    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const sourceDataUri = await fileToDataUri(sourceFile);
      const targetDataUri = await fileToDataUri(targetFile);

      const sourceInput: FileInput = {
        dataUri: sourceDataUri,
        language: language,
      };
      const targetInput: FileInput = {
        dataUri: targetDataUri,
        language: language,
      };

      const result = await performVerification(sourceInput, targetInput);
      setVerificationResult(result);
    } catch (error) {
      console.error('Verification failed', error);
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description:
          error instanceof Error
            ? error.message
            : 'The AI tool could not complete the verification.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-muted/40 py-12 md:py-24">
        <div className="container">
          <Card className="max-w-6xl mx-auto">
            <CardHeader>
              <CardTitle className="text-3xl font-headline">
                AI Document Verification
              </CardTitle>
              <CardDescription>
                Upload two versions of a document (even in different formats like PDF, DOCX, or JPG) to check for differences and potential tampering.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <FileUploader
                    title="Original Document"
                    file={sourceFile}
                    onFileChange={handleFileChange(setSourceFile)}
                    isUploading={isVerifying}
                  />
                <FileUploader
                    title="Comparison Document"
                    file={targetFile}
                    onFileChange={handleFileChange(setTargetFile)}
                    isUploading={isVerifying}
                  />
              </div>
               <div className="space-y-2 max-w-sm mx-auto">
                    <Label htmlFor="language">Document Language</Label>
                    <Select
                      value={language}
                      onValueChange={setLanguage}
                      disabled={isVerifying}
                    >
                      <SelectTrigger id="language">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="English">English</SelectItem>
                        <SelectItem value="Spanish">Spanish</SelectItem>
                        <SelectItem value="French">French</SelectItem>
                        <SelectItem value="German">German</SelectItem>
                        <SelectItem value="Japanese">Japanese</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">Providing the language helps the AI perform a more accurate comparison.</p>
                </div>
              <Button
                onClick={handleVerify}
                disabled={isVerifying || !sourceFile || !targetFile}
                className="w-full"
                size="lg"
              >
                {isVerifying ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-5 w-5" />
                )}
                Verify with AI
              </Button>
            </CardContent>
          </Card>

          {isVerifying && (
            <Card className="max-w-6xl mx-auto mt-8">
              <CardContent className="p-8 flex flex-col items-center justify-center text-center gap-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <h3 className="text-xl font-semibold">
                  Analyzing Documents...
                </h3>
                <p className="text-muted-foreground max-w-md">
                  Our AI is meticulously comparing your documents. This may take
                  a moment, especially for large files.
                </p>
              </CardContent>
            </Card>
          )}

          {verificationResult && (
            <Card className="max-w-6xl mx-auto mt-8">
              <CardHeader>
                <CardTitle>Verification Results</CardTitle>
                <CardDescription>
                  {verificationResult.discrepancies.length > 0
                    ? `Found ${verificationResult.discrepancies.length} potential issue(s). Review the suggestions below.`
                    : 'No significant differences found between the documents.'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {verificationResult.discrepancies.length > 0 ? (
                  <Accordion type="single" collapsible className="w-full">
                    {verificationResult.discrepancies.map((d, i) => (
                      <AccordionItem key={i} value={`item-${i}`}>
                        <AccordionTrigger>
                          <div className="flex items-center gap-3">
                            <AlertCircle className="h-5 w-5 text-destructive" />
                            <span className="font-medium">
                              Potential Discrepancy #{i + 1}
                            </span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-1 text-primary">
                              AI Analysis:
                            </h4>
                            <p className="text-sm text-muted-foreground italic">
                              {d.reason}
                            </p>
                          </div>
                          <Separator />
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="font-semibold text-sm mb-2">
                                Original Document Text:
                              </h4>
                              <blockquote className="border-l-2 pl-4 text-sm text-muted-foreground bg-background p-2 rounded-r-md">
                                {d.sourceText}
                              </blockquote>
                            </div>
                            <div>
                              <h4 className="font-semibold text-sm mb-2">
                                Comparison Document Text:
                              </h4>
                              <blockquote className="border-l-2 pl-4 text-sm text-muted-foreground bg-background p-2 rounded-r-md">
                                {d.targetText}
                              </blockquote>
                            </div>
                          </div>
                          {d.suggestedRevision && (
                            <>
                              <Separator />
                              <div>
                                <h4 className="font-semibold text-sm mb-2">
                                  Suggested Revision:
                                </h4>
                                <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-md border border-green-200 dark:border-green-900">
                                  <p className="text-sm font-medium text-green-800 dark:text-green-200">
                                    {d.suggestedRevision}
                                  </p>
                                </div>
                              </div>
                            </>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="flex items-center gap-3 rounded-lg bg-green-50 p-4 text-green-700 dark:bg-green-950 dark:text-green-300 border border-green-200 dark:border-green-800">
                    <CheckCircle className="h-5 w-5" />
                    <p className="font-medium">
                      The AI verification tool did not find any significant
                      semantic issues.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

interface FileUploaderProps {
  title: string;
  file: File | null;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  isUploading: boolean;
}

function FileUploader({ title, file, onFileChange, isUploading }: FileUploaderProps) {
  return (
    <div className="space-y-4">
        <h3 className="font-semibold text-lg text-center">{title}</h3>
        <div className="flex items-center justify-center w-full">
        <label
            htmlFor={`dropzone-file-${title.replace(/\s+/g, '-')}`}
            className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-background hover:bg-muted/80"
        >
            <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-2">
            {file ? (
                <>
                <FileIcon className="w-10 h-10 mb-4 text-primary" />
                <p className="mb-2 text-sm text-foreground font-semibold">
                    {file.name}
                </p>
                <p className="text-xs text-muted-foreground">
                    ({(file.size / 1024).toFixed(2)} KB)
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                    Click to change file
                </p>
                </>
            ) : (
                <>
                <UploadCloud className="w-10 h-10 mb-4 text-muted-foreground" />
                <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or drag
                    and drop
                </p>
                <p className="text-xs text-muted-foreground">
                    PDF, DOCX, PNG, JPG (MAX. 10MB)
                </p>
                </>
            )}
            </div>
            <input
            id={`dropzone-file-${title.replace(/\s+/g, '-')}`}
            type="file"
            className="hidden"
            onChange={onFileChange}
            disabled={isUploading}
            accept=".pdf,.docx,.png,.jpeg,.jpg"
            />
        </label>
        </div>
    </div>
  );
}

    