
'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Languages,
  Loader2,
  Sparkles,
  Upload,
  AlertCircle,
  CheckCircle,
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
import { mockOrders, mockSourceText } from '@/lib/data';
import { verifyTranslation } from './actions';
import type { VerifyDocumentOutput } from '@/ai/flows/document-verification';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import type { FileInput } from '@/app/document-verification/actions';

export default function TaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const task = mockOrders.find((o) => o.id === id) ?? mockOrders[1];

  const [targetText, setTargetText] = useState('');
  const [verificationResult, setVerificationResult] = useState<VerifyDocumentOutput | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleVerify = async () => {
    setIsVerifying(true);
    setVerificationResult(null);
    try {
        const sourceInput: FileInput = {
            dataUri: `data:text/plain;base64,${btoa(mockSourceText)}`,
            language: task.sourceLang
        }
        const targetInput: FileInput = {
            dataUri: `data:text/plain;base64,${btoa(targetText)}`,
            language: task.targetLang
        }
      const result = await verifyTranslation(sourceInput, targetInput);
      setVerificationResult(result);
    } catch (error) {
      console.error('Verification failed', error);
      toast({
        variant: 'destructive',
        title: 'Verification Failed',
        description: 'The AI tool could not complete the verification.',
      });
    } finally {
      setIsVerifying(false);
    }
  };
  
  const handleSubmit = async () => {
    setIsSubmitting(true);
    // In a real app, this would involve uploading the file and updating the backend.
    // Here, we'll just simulate it with a delay.
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // In a real app, the global state would update. For mock, we can't easily change `mockOrders`.
    // We will navigate away and show a success message.
    
    setIsSubmitting(false);

    toast({
        title: "Task Completed!",
        description: `You have successfully submitted the translation for order #${task.id}.`,
    });
    
    router.push('/translator/dashboard');
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="grid auto-rows-max items-start gap-4 md:col-span-2 md:gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Document Verification Tool</CardTitle>
            <CardDescription>
              Enter your translation and use the AI tool to check for semantic discrepancies.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <h3 className="font-semibold">Source Document ({task.sourceLang})</h3>
                <Textarea
                  readOnly
                  value={mockSourceText}
                  className="h-96 resize-none bg-muted"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold">Your Translation ({task.targetLang})</h3>
                <Textarea
                  placeholder="Enter your translation here..."
                  value={targetText}
                  onChange={(e) => setTargetText(e.target.value)}
                  className="h-96 resize-none"
                />
              </div>
            </div>
            <Button onClick={handleVerify} disabled={isVerifying || !targetText}>
              {isVerifying ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-4 w-4" />
              )}
              Verify with AI
            </Button>
          </CardContent>
        </Card>
        
        {isVerifying && (
          <Card>
            <CardContent className="p-6 flex items-center justify-center">
              <Loader2 className="mr-2 h-6 w-6 animate-spin" />
              <p className="text-muted-foreground">Analyzing translation for discrepancies...</p>
            </CardContent>
          </Card>
        )}

        {verificationResult && (
          <Card>
            <CardHeader>
              <CardTitle>Verification Results</CardTitle>
              <CardDescription>
                {verificationResult.discrepancies.length > 0
                  ? `Found ${verificationResult.discrepancies.length} potential issue(s). Review the suggestions below.`
                  : 'No major discrepancies found. Good work!'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {verificationResult.discrepancies.length > 0 ? (
                <Accordion type="single" collapsible className="w-full">
                  {verificationResult.discrepancies.map((d, i) => (
                    <AccordionItem key={i} value={`item-${i}`}>
                      <AccordionTrigger>
                        <div className="flex items-center gap-2">
                          <AlertCircle className="h-5 w-5 text-destructive" />
                          <span>Potential Discrepancy #{i + 1}</span>
                        </div>
                      </AccordionTrigger>
                      <AccordionContent className="space-y-4">
                        <div>
                          <h4 className="font-semibold text-sm mb-1">Reason:</h4>
                          <p className="text-sm text-muted-foreground italic">{d.reason}</p>
                        </div>
                        <Separator />
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h4 className="font-semibold text-sm mb-1">Source Text:</h4>
                            <blockquote className="border-l-2 pl-2 text-sm text-muted-foreground">{d.sourceText}</blockquote>
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm mb-1">Target Text:</h4>
                            <blockquote className="border-l-2 pl-2 text-sm text-muted-foreground">{d.targetText}</blockquote>
                          </div>
                        </div>
                        {d.suggestedRevision && (
                          <>
                           <Separator />
                           <div>
                              <h4 className="font-semibold text-sm mb-1">Suggested Revision:</h4>
                              <div className="bg-muted p-3 rounded-md">
                                <p className="text-sm font-medium">{d.suggestedRevision}</p>
                              </div>
                            </div>
                          </>
                        )}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              ) : (
                <div className="flex items-center gap-3 rounded-lg bg-green-50 p-4 text-green-700 dark:bg-green-950 dark:text-green-300">
                    <CheckCircle className="h-5 w-5"/>
                    <p className="font-medium">The AI verification tool did not find any significant semantic issues.</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <div className="grid auto-rows-max items-start gap-4 md:col-span-1 md:gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Task Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Document</span>
              <span className="font-semibold">{task.documentName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Task ID</span>
              <span className="font-semibold">{task.id}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Languages</span>
              <span className="font-semibold">
                {task.sourceLang} to {task.targetLang}
              </span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Submit Final Document</CardTitle>
            <CardDescription>
              Upload the final, stamped PDF for client delivery.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <Button onClick={handleSubmit} disabled={isSubmitting || !targetText} className="w-full">
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                Submit & Mark as Complete
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                This will complete the task and notify the client.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

    