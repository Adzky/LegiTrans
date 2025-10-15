'use client';

import Image from 'next/image';
import { Languages, Star, Briefcase, Edit, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { mockTranslators } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

export default function TranslatorProfilePage() {
  const [translator] = useState(mockTranslators[0]); // Using first translator as mock
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const avatar = PlaceHolderImages.find((img) => img.id === translator.avatar);
  const { toast } = useToast();

  const handleRequestSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // In a real app, this would submit the request to the backend.
    // For now, we just show a toast message.
    setIsDialogOpen(false);
    toast({
        title: "Update Request Submitted",
        description: "Your request has been sent to the administrators for review.",
    });
  };


  return (
    <>
      <Card>
        <CardHeader className="flex flex-col items-center text-center">
          {avatar && (
            <Image
              alt="Translator avatar"
              className="mb-4 aspect-square rounded-full object-cover"
              height="128"
              src={avatar.imageUrl}
              width="128"
            />
          )}
          <CardTitle className="text-2xl">{translator.name}</CardTitle>
          <CardDescription>ID: {translator.id}</CardDescription>
          <div className="flex items-center gap-2 pt-2">
            <Badge
              variant={
                translator.status === 'Verified' ? 'default' : 'secondary'
              }
              className={translator.status === 'Verified' ? 'bg-green-600' : ''}
            >
              {translator.status}
            </Badge>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="font-semibold">
                {translator.avgRating.toFixed(1)}
              </span>
              <span className="text-sm text-muted-foreground">
                ({translator.completedJobs} jobs)
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Languages className="w-5 h-5 text-primary" /> Language Pairs
            </h3>
            <div className="flex flex-wrap gap-2">
              {translator.languages.map((lang) => (
                <Badge key={lang} variant="secondary">
                  {lang}
                </Badge>
              ))}
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="font-semibold flex items-center gap-2 mb-2">
              <Briefcase className="w-5 h-5 text-primary" /> Specialties
            </h3>
            <div className="flex flex-wrap gap-2">
              {translator.specialties.map((spec) => (
                <Badge key={spec} variant="outline">
                  {spec}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
        <CardFooter>
            <Button className="w-full" onClick={() => setIsDialogOpen(true)}>
                <Edit className="mr-2 h-4 w-4" /> Request Profile Update
            </Button>
        </CardFooter>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Profile Update</DialogTitle>
            <DialogDescription>
              Submit new languages or specialties for verification. An administrator will review your request and uploaded certificate.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRequestSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="languages" className="text-right">
                  Languages
                </Label>
                <Input
                  id="languages"
                  name="languages"
                  placeholder="e.g., German to English"
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="specialties" className="text-right">
                  Specialties
                </Label>
                <Input
                  id="specialties"
                  name="specialties"
                  placeholder="e.g., Technical, Marketing"
                  className="col-span-3"
                />
              </div>
               <div className="grid grid-cols-4 items-start gap-4">
                 <Label htmlFor="certificate" className="text-right pt-2">
                    Certificate
                 </Label>
                 <div className="col-span-3">
                    <label
                        htmlFor="certificate-file"
                        className="flex w-full cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 hover:bg-gray-100 dark:border-gray-600 dark:bg-gray-700 dark:hover:border-gray-500 dark:hover:bg-gray-600"
                    >
                        <div className="flex flex-col items-center justify-center">
                            <UploadCloud className="mb-2 h-6 w-6 text-gray-500 dark:text-gray-400" />
                            <p className="text-sm text-gray-500 dark:text-gray-400"><span className="font-semibold">Click to upload</span></p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">PDF, PNG, or JPG</p>
                        </div>
                        <input id="certificate-file" type="file" className="hidden" />
                    </label>
                 </div>
               </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit for Review</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
