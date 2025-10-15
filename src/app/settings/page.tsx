'use client';

import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { FormEvent } from 'react';

export default function FeedbackPage() {
  const { toast } = useToast();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // In a real app, this would send the data to a feedback/support backend.
    toast({
      title: 'Feedback Sent',
      description: "Thanks for your feedback! We appreciate you helping us improve.",
    });
    // Maybe reset the form here
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Submit Feedback</CardTitle>
          <CardDescription>
            Have an idea or found something that could be better? We'd love to hear it.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  placeholder="e.g., Suggestion for dashboard"
                  required
                />
            </div>
            <div className="space-y-2">
               <Label htmlFor="message">Feedback</Label>
               <Textarea
                  id="message"
                  placeholder="Please describe your feedback in detail."
                  rows={8}
                  required
                />
            </div>
            <Button type="submit">Submit Feedback</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
