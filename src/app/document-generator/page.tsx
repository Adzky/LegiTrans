
"use client";

import { useState } from 'react';
import { z } from 'zod';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { saveAs } from 'file-saver';
import { Loader2, FileDown, Sparkles, ArrowLeft, PlusCircle, Trash2 } from 'lucide-react';

import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { documentTypes } from '@/lib/document-types';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';

type DocumentType = keyof typeof documentTypes;

type GeneratedFile = {
    name: string;
    data: string; // base64
    mimeType: string;
} | null;

type PreviewState = {
    title: string;
    content: string;
} | null;

const languages = [
    { value: 'English', label: 'English' },
    { value: 'Spanish', label: 'Spanish' },
    { value: 'French', label: 'French' },
    { value: 'German', label: 'German' },
    { value: 'Portuguese', label: 'Portuguese' },
    { value: 'Italian', label: 'Italian' },
    { value: 'Dutch', label: 'Dutch' },
    { value: 'Russian', label: 'Russian' },
    { value: 'Chinese', label: 'Chinese' },
    { value: 'Japanese', label: 'Japanese' },
];

export default function DocumentGeneratorPage() {
  const [selectedType, setSelectedType] = useState<DocumentType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [preview, setPreview] = useState<PreviewState>(null);
  const [generatedFile, setGeneratedFile] = useState<GeneratedFile>(null);
  const { toast } = useToast();

  const formSchema = z.object({
      language: z.string().min(1),
      customFields: selectedType ? documentTypes[selectedType].schema : z.object({}),
  });
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
    control,
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
        language: 'English',
        customFields: {}
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "customFields.repertoriumEntries"
  });

  const handleTypeChange = (value: string) => {
    const type = value as DocumentType;
    setSelectedType(type);
    setPreview(null);
    setGeneratedFile(null);
    const defaultValues: Record<string, any> = {};
    const shape = documentTypes[type].schema.shape as Record<string, any>;
    for (const key in shape) {
        if(key === 'repertoriumEntries') {
            defaultValues[key] = [{ number: '1', date: '', document: '', language: '', client: '' }];
        } else {
             defaultValues[key] = '';
        }
    }
    reset({
        language: getValues('language'),
        customFields: defaultValues
    }); 
  };

  const handleGenerate = async (data: Record<string, any>) => {
    if (!selectedType) return;
    setIsLoading(true);
    setPreview(null);
    setGeneratedFile(null);
    
    try {
      const response = await fetch('/api/generate-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          documentType: selectedType,
          language: data.language,
          customFields: data.customFields,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate document.');
      }
      
      const result = await response.json();
      setPreview(result.preview);
      setGeneratedFile(result.file);

    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
        toast({
            variant: 'destructive',
            title: 'Generation Failed',
            description: errorMessage,
        });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedFile) return;
    try {
      const byteCharacters = atob(generatedFile.data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: generatedFile.mimeType });
      
      saveAs(blob, generatedFile.name);

      toast({
        title: 'Document Downloaded',
        description: `${generatedFile.name} has been saved.`,
      });

    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Download Failed',
            description: 'Could not process the file for download.',
        });
    }
  };

  const handleBackToForm = () => {
    setPreview(null);
    setGeneratedFile(null);
  }

  const renderField = (fieldName: string) => {
    const fieldError = errors.customFields?.[fieldName as keyof typeof errors.customFields];
    return (
        <div key={fieldName} className="space-y-2">
            <Label htmlFor={fieldName} className="capitalize">
                {fieldName.replace(/([A-Z])/g, ' $1')}
            </Label>
            <Input
                id={fieldName}
                {...register(`customFields.${fieldName}`)}
                placeholder={`Enter ${fieldName.replace(/([A-Z])/g, ' $1').toLowerCase()}`}
                disabled={isLoading}
            />
            {fieldError && (
                <p className="text-sm font-medium text-destructive">
                    {fieldError.message as string}
                </p>
            )}
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 bg-muted/40 py-12 md:py-24">
            <div className="container">
                <Card className="max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-3xl font-headline">AI Document Generator</CardTitle>
                        <CardDescription>
                            {preview 
                                ? "Review the AI-generated document preview below. When you're satisfied, download it as a DOCX file."
                                : "Select a document type, choose a language, and fill in the details to generate a preview of your document with AI."
                            }
                        </CardDescription>
                    </CardHeader>
                    
                    {!preview ? (
                        <form onSubmit={handleSubmit(handleGenerate)}>
                            <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="documentType">Document Type</Label>
                                    <Select onValueChange={handleTypeChange}>
                                    <SelectTrigger id="documentType">
                                        <SelectValue placeholder="Select a document type..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {Object.entries(documentTypes).map(([key, value]) => (
                                        <SelectItem key={key} value={key}>
                                            {value.name}
                                        </SelectItem>
                                        ))}
                                    </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="language">Desired Language</Label>
                                    <Controller
                                        name="language"
                                        control={control}
                                        render={({ field }) => (
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <SelectTrigger id="language">
                                                    <SelectValue placeholder="Select language..." />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {languages.map(lang => (
                                                        <SelectItem key={lang.value} value={lang.value}>{lang.label}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        )}
                                    />
                                </div>
                            </div>

                            {selectedType && (
                                <div className="space-y-4 pt-4 border-t">
                                {Object.keys(documentTypes[selectedType].schema.shape).map((fieldName) => {
                                    if (fieldName === 'repertoriumEntries') {
                                        return (
                                            <div key="repertorium-section" className="space-y-4">
                                                 <Label>Repertorium Entries</Label>
                                                 <p className="text-sm text-muted-foreground">Add entries for the translator's log book.</p>
                                                 <div className="space-y-4 rounded-md border p-4">
                                                    {fields.map((item, index) => (
                                                        <div key={item.id} className="grid grid-cols-1 gap-4 sm:grid-cols-11 sm:items-end">
                                                            <Input {...register(`customFields.repertoriumEntries.${index}.number`)} placeholder="No." className="sm:col-span-1" />
                                                            <Input {...register(`customFields.repertoriumEntries.${index}.date`)} placeholder="Date" className="sm:col-span-2" />
                                                            <Input {...register(`customFields.repertoriumEntries.${index}.document`)} placeholder="Document" className="sm:col-span-3" />
                                                            <Input {...register(`customFields.repertoriumEntries.${index}.language`)} placeholder="Language" className="sm:col-span-2" />
                                                            <Input {...register(`customFields.repertoriumEntries.${index}.client`)} placeholder="Client" className="sm:col-span-2" />
                                                            <Button type="button" variant="ghost" size="icon" className="sm:col-span-1" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive"/></Button>
                                                        </div>
                                                    ))}
                                                 </div>
                                                 <Button type="button" variant="outline" size="sm" onClick={() => append({ number: `${fields.length + 1}`, date: '', document: '', language: '', client: '' })}>
                                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Row
                                                 </Button>
                                            </div>
                                        );
                                    }
                                    return renderField(fieldName)
                                })}
                                </div>
                            )}
                            </CardContent>
                            <CardFooter>
                                <Button type="submit" disabled={!selectedType || isLoading} className="w-full">
                                    {isLoading ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    ) : (
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    )}
                                    Generate Preview
                                </Button>
                            </CardFooter>
                        </form>
                    ) : (
                        <>
                         <CardContent>
                            <div className="prose prose-sm dark:prose-invert max-h-[60vh] overflow-y-auto rounded-md border bg-background p-6">
                                <h1>{preview.title}</h1>
                                {preview.content.split('\n').map((p, i) => (
                                    <p key={i}>{p}</p>
                                ))}
                            </div>
                         </CardContent>
                         <CardFooter className="flex justify-between">
                            <Button variant="outline" onClick={handleBackToForm}>
                                <ArrowLeft className="mr-2 h-4 w-4"/>
                                Back to Form
                            </Button>
                            <Button onClick={handleDownload} disabled={!generatedFile}>
                                <FileDown className="mr-2 h-4 w-4" />
                                Download .docx
                            </Button>
                         </CardFooter>
                        </>
                    )}
                </Card>
            </div>
        </main>
        <Footer />
    </div>
  );
}

    