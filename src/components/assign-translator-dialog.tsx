'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { TranslationOrder, Translator } from '@/lib/data';

interface AssignTranslatorDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order: TranslationOrder;
  translators: Translator[];
  onAssign: (orderId: string, translatorName: string) => void;
}

export function AssignTranslatorDialog({
  isOpen,
  onOpenChange,
  order,
  translators,
  onAssign,
}: AssignTranslatorDialogProps) {
  const [selectedTranslator, setSelectedTranslator] = useState<string>('');
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!selectedTranslator) {
        toast({
            variant: "destructive",
            title: "No translator selected",
            description: "Please select a translator from the list.",
        });
        return;
    }

    onAssign(order.id, selectedTranslator);
    onOpenChange(false);
    
    toast({
        title: "Translator Assigned",
        description: `${selectedTranslator} has been assigned to order #${order.id}.`,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Assign Translator to Order #{order.id}</DialogTitle>
          <DialogDescription>
            Select a verified translator to assign to this translation project.
            The order status will be updated to "In Progress".
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <Label htmlFor="translator-select" className="mb-2 block">
            Verified Translators
          </Label>
          <Select onValueChange={setSelectedTranslator} value={selectedTranslator}>
            <SelectTrigger id="translator-select">
              <SelectValue placeholder="Select a translator..." />
            </SelectTrigger>
            <SelectContent>
              {translators.map((translator) => (
                <SelectItem key={translator.id} value={translator.name}>
                  {translator.name} ({translator.languages.join(', ')})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Assign & Notify</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
