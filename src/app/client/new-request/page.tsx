'use client';

import { useState } from 'react';
import {
  UploadCloud,
  File as FileIcon,
  Languages,
  Loader2,
  Calculator,
  CreditCard,
  CheckCircle,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { useForm, FormProvider, useFormContext, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getPaymentPrediction, getWordCount } from './actions';
import type { PaymentPredictionOutput } from './pricing';
import { useToast } from '@/hooks/use-toast';

const STEPS = [
  { id: '01', name: 'Upload Document', fields: ['document'] },
  {
    id: '02',
    name: 'Select Details',
    fields: ['sourceLanguage', 'targetLanguage', 'documentType'],
  },
  { id: '03', name: 'Get Quote & Pay', fields: [] },
  { id: '04', name: 'Confirmation', fields: [] },
];

const formSchema = z.object({
  document: z.instanceof(FileList).refine((files) => files.length > 0, 'File is required.'),
  wordCount: z.number().min(1, "Word count must be at least 1."),
  sourceLanguage: z.string().min(1, 'Source language is required.'),
  targetLanguage: z.string().min(1, 'Target language is required.'),
  documentType: z.string().min(1, 'Document type is required.'),
});

type FormData = z.infer<typeof formSchema>;

export default function NewRequestPage() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoadingPrediction, setIsLoadingPrediction] = useState(false);
  const [prediction, setPrediction] = useState<PaymentPredictionOutput | null>(
    null
  );

  const methods = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sourceLanguage: 'English',
      targetLanguage: 'Spanish',
      documentType: 'General',
      wordCount: 0,
    },
  });

  const {
    handleSubmit,
    trigger,
    getValues,
  } = methods;

  const handleNext = async () => {
    const fields = STEPS[currentStep].fields;
    const output = await trigger(fields as (keyof FormData)[], {
      shouldFocus: true,
    });
    if (!output) return;

    if (currentStep === 1) {
      // Get Quote
      setIsLoadingPrediction(true);
      try {
        const values = getValues();
        const predictionResult = await getPaymentPrediction({
          wordCount: values.wordCount,
          documentType: values.documentType,
          sourceLanguage: values.sourceLanguage,
          targetLanguage: values.targetLanguage,
        });
        setPrediction(predictionResult);
      } catch (error) {
        console.error('Failed to get prediction:', error);
      } finally {
        setIsLoadingPrediction(false);
      }
    }

    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const processForm = (data: FormData) => {
    // Final submission logic
    console.log('Form submitted:', data);
    setCurrentStep(STEPS.length - 1);
  };

  return (
    <FormProvider {...methods}>
      <div className="space-y-8">
        <nav aria-label="Progress">
          <ol role="list" className="space-y-4 md:flex md:space-x-8 md:space-y-0">
            {STEPS.map((step, index) => (
              <li key={step.name} className="md:flex-1">
                <div
                  className={`group flex flex-col border-l-4 py-2 pl-4 md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4 ${
                    index <= currentStep
                      ? 'border-primary'
                      : 'border-muted'
                  }`}
                >
                  <span className="text-sm font-medium text-primary">
                    {step.id}
                  </span>
                  <span className="text-sm font-medium">{step.name}</span>
                </div>
              </li>
            ))}
          </ol>
        </nav>

        <form onSubmit={handleSubmit(processForm)}>
          <Card>
            <CardHeader>
              <CardTitle>{STEPS[currentStep].name}</CardTitle>
              <CardDescription>
                Follow the steps to create your translation request.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <StepContent step={currentStep} prediction={prediction} isLoading={isLoadingPrediction} />
            </CardContent>
            <CardFooter className="flex justify-between">
               {currentStep > 0 && currentStep < STEPS.length - 1 && (
                <Button onClick={handlePrev} variant="outline" type="button">
                  Previous
                </Button>
              )}
               {currentStep === 0 && <div />}
              {currentStep < STEPS.length - 2 && (
                <Button onClick={handleNext} type="button">
                  Next
                </Button>
              )}
              {currentStep === STEPS.length - 2 && (
                <Button type="submit">Confirm and Pay</Button>
              )}
            </CardFooter>
          </Card>
        </form>
      </div>
    </FormProvider>
  );
}

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}


function StepContent({
  step,
  prediction,
  isLoading,
}: {
  step: number;
  prediction: PaymentPredictionOutput | null;
  isLoading: boolean;
}) {
  const { control, register, formState: { errors }, setValue, watch, getValues } = useFormContext<FormData>();
  const [fileName, setFileName] = useState<string | null>(null);
  const [isCounting, setIsCounting] = useState(false);
  const { toast } = useToast();
  const documentFile = watch('document');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      setValue('document', files, { shouldValidate: true });
      setFileName(file.name);
      setIsCounting(true);
      
      try {
        const dataUri = await fileToDataUri(file);
        const sourceLanguage = getValues('sourceLanguage');
        const result = await getWordCount({
          document: dataUri,
          language: sourceLanguage,
        });
        setValue('wordCount', result.wordCount, { shouldValidate: true });
        toast({
          title: "Word Count Complete",
          description: `The document has an estimated ${result.wordCount} words.`,
        });
      } catch (error) {
        console.error("AI Word Count Failed:", error);
        toast({
          variant: "destructive",
          title: "Word Count Failed",
          description: "AI could not determine word count. Please request a manual review if the count seems incorrect.",
        });
         // Fallback to 0 if AI fails
        setValue('wordCount', 0);
      } finally {
        setIsCounting(false);
      }
    }
  };

  const handleReviewRequest = () => {
    toast({
        title: "Review Request Sent",
        description: "An administrator has been notified to review the word count for your document.",
    });
  };

  switch (step) {
    case 0:
      return (
        <div className="space-y-4">
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="dropzone-file"
              className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                {isCounting ? (
                    <>
                      <Loader2 className="w-10 h-10 mb-4 text-primary animate-spin" />
                      <p className="mb-2 text-sm text-foreground">Analyzing document...</p>
                      <p className="text-xs text-muted-foreground">{fileName}</p>
                    </>
                ) : fileName ? (
                  <>
                    <FileIcon className="w-10 h-10 mb-4 text-primary" />
                    <p className="mb-2 text-sm text-foreground">{fileName}</p>
                    <p className="text-xs text-muted-foreground">Click to change file</p>
                  </>
                ) : (
                  <>
                    <UploadCloud className="w-10 h-10 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-muted-foreground">PDF, DOCX, PNG, JPG (MAX. 10MB)</p>
                  </>
                )}
              </div>
              <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} disabled={isCounting} />
            </label>
          </div>
          {errors.document && !documentFile && (
            <p className="text-sm font-medium text-destructive">
              {(errors.document.message as string) || 'A file is required'}
            </p>
          )}
           <input type="hidden" {...register('wordCount')} />
        </div>
      );
    case 1:
      return (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="wordCount">AI-Powered Word Count</Label>
            <div className="flex items-center gap-2">
              <Input
                id="wordCount"
                type="number"
                {...register('wordCount', { valueAsNumber: true })}
                readOnly
                className="bg-muted"
              />
              <Button type="button" variant="outline" size="sm" onClick={handleReviewRequest}>
                <HelpCircle className="mr-2 h-4 w-4" />
                Request Review
              </Button>
            </div>
             {errors.wordCount && (
                <p className="text-sm font-medium text-destructive">
                    {errors.wordCount.message}
                </p>
            )}
             <p className="text-xs text-muted-foreground">The word count is determined automatically. If it seems incorrect, please request a review.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="sourceLanguage">Source Language</Label>
            <Controller
              name="sourceLanguage"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="sourceLanguage">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Spanish">Spanish</SelectItem>
                    <SelectItem value="French">French</SelectItem>
                    <SelectItem value="German">German</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="targetLanguage">Target Language</Label>
             <Controller
              name="targetLanguage"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="targetLanguage">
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
              )}
            />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="documentType">Document Type</Label>
             <Controller
              name="documentType"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <SelectTrigger id="documentType">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General">General</SelectItem>
                    <SelectItem value="Legal">Legal</SelectItem>
                    <SelectItem value="Technical">Technical</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
        </div>
      );
    case 2:
      return (
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="ml-4 text-muted-foreground">Calculating your quote...</p>
            </div>
          ) : prediction ? (
            <div>
              <h3 className="text-lg font-medium">Your Quote</h3>
              <Card className="mt-2">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <p className="text-muted-foreground">Estimated Price</p>
                    <p className="text-2xl font-bold">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: prediction.currency,
                      }).format(prediction.predictedPayment)}
                    </p>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground italic flex items-center">
                    <Calculator className="inline-block w-4 h-4 mr-2 flex-shrink-0" />
                    <span>{prediction.reasoning}</span>
                  </p>
                </CardContent>
              </Card>
              <div className="mt-6">
                <h3 className="text-lg font-medium">Payment Details</h3>
                 <div className="p-6 mt-2 border rounded-lg">
                    <p className="text-center text-muted-foreground">Mock payment integration. Click "Confirm and Pay" to finalize.</p>
                 </div>
              </div>
            </div>
          ) : (
            <p className="text-center text-muted-foreground">Could not generate a quote. Please go back and try again.</p>
          )}
        </div>
      );
    case 3:
      return (
        <div className="text-center py-8">
            <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
            <h2 className="mt-4 text-2xl font-bold">Request Submitted!</h2>
            <p className="mt-2 text-muted-foreground">
                Your translation request has been successfully submitted. You can track its progress in your dashboard.
            </p>
            <Button asChild className="mt-6">
                <a href="/client/dashboard">Go to Dashboard</a>
            </Button>
        </div>
      )
    default:
      return null;
  }
}
