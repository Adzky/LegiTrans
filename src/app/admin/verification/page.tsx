'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle, XCircle, FileText, ShieldQuestion, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  mockTranslators as initialTranslators,
  mockVerificationRequests as initialVerificationRequests,
  mockWordCountReviewRequests as initialWordCountRequests,
  type Translator,
  type VerificationRequest,
  type WordCountReviewRequest,
} from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Input } from '@/components/ui/input';

export default function AdminVerificationPage() {
  const [translators, setTranslators] = useState<Translator[]>(initialTranslators);
  const [verificationRequests, setVerificationRequests] = useState<VerificationRequest[]>(initialVerificationRequests);
  const [wordCountRequests, setWordCountRequests] = useState<WordCountReviewRequest[]>(initialWordCountRequests);
  const { toast } = useToast();

  const handleApplication = (translatorId: string, action: 'approve' | 'reject') => {
    const translator = translators.find(t => t.id === translatorId);
    if (!translator) return;

    setTranslators(prev =>
      prev.map(t =>
        t.id === translatorId
          ? { ...t, status: action === 'approve' ? 'Verified' : 'Rejected' }
          : t
      )
    );
    
    toast({
      title: `Application ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `Translator ${translator.name} has been ${action === 'approve' ? 'verified' : 'rejected'}.`,
    });
  };
  
  const handleProfileRequest = (requestId: string, action: 'approve' | 'reject') => {
    const request = verificationRequests.find(r => r.id === requestId);
    if (!request) return;

    setVerificationRequests(prev => prev.filter(r => r.id !== requestId));

     toast({
      title: `Request ${action === 'approve' ? 'Approved' : 'Rejected'}`,
      description: `The profile update request from ${request.translatorName} has been processed.`,
    });
  };
  
  const handleWordCountRequest = (requestId: string) => {
     const request = wordCountRequests.find(r => r.id === requestId);
     if (!request) return;
     setWordCountRequests(prev => prev.filter(r => r.id !== requestId));
      toast({
      title: `Word Count Reviewed`,
      description: `The word count for order ${request.orderId} has been marked as reviewed.`,
    });
  }

  const pendingTranslators = translators.filter(
    (t) => t.status === 'Pending'
  );

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>New Translator Applications</CardTitle>
          <CardDescription>
            Review and approve or reject new translator applications.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="hidden w-[100px] sm:table-cell">
                  <span className="sr-only">Image</span>
                </TableHead>
                <TableHead>Name</TableHead>
                <TableHead className="hidden md:table-cell">Languages</TableHead>
                <TableHead className="hidden md:table-cell">Specialties</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pendingTranslators.map((translator) => {
                const avatar = PlaceHolderImages.find(
                  (img) => img.id === translator.avatar
                );
                return (
                  <TableRow key={translator.id}>
                    <TableCell className="hidden sm:table-cell">
                      {avatar && (
                        <Image
                          alt="Translator avatar"
                          className="aspect-square rounded-full object-cover"
                          height="48"
                          src={avatar.imageUrl}
                          width="48"
                        />
                      )}
                    </TableCell>
                    <TableCell className="font-medium">
                      {translator.name}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-col gap-1">
                        {translator.languages.map(lang => <span key={lang}>{lang}</span>)}
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      <div className="flex flex-wrap gap-1">
                        {translator.specialties.map(spec => <Badge key={spec} variant="outline">{spec}</Badge>)}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/translator/profile`}>View Profile</Link>
                        </Button>
                        <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleApplication(translator.id, 'approve')}>
                          <CheckCircle className="mr-2 h-4 w-4" /> Approve
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleApplication(translator.id, 'reject')}>
                          <XCircle className="mr-2 h-4 w-4" /> Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
               {pendingTranslators.length === 0 && (
                  <TableRow>
                      <TableCell colSpan={5} className="h-24 text-center">
                          No pending applications.
                      </TableCell>
                  </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Separator />
      
      <Card>
        <CardHeader>
          <CardTitle>Word Count Review Requests</CardTitle>
          <CardDescription>
            Review client requests to verify AI-generated word counts.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>AI Count</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wordCountRequests.map((request) => (
                 <TableRow key={request.id}>
                    <TableCell>
                      <Link href={`/order/${request.orderId}`} className="font-medium hover:underline">{request.orderId}</Link>
                    </TableCell>
                    <TableCell>{request.clientName}</TableCell>
                    <TableCell>{request.documentName}</TableCell>
                    <TableCell>{request.aiWordCount} words</TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="outline" size="sm">
                          <Edit className="mr-2 h-4 w-4" />
                          Adjust & Notify
                        </Button>
                        <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleWordCountRequest(request.id)}>
                          <CheckCircle className="mr-2 h-4 w-4" /> Mark as Reviewed
                        </Button>
                      </div>
                    </TableCell>
                 </TableRow>
              ))}
              {wordCountRequests.length === 0 && (
                <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                        No pending word count review requests.
                    </TableCell>
                </TableRow>
            )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Profile Update Requests</CardTitle>
          <CardDescription>
            Review and approve or reject requests for updated skills and languages.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Translator</TableHead>
                <TableHead>Requested Change</TableHead>
                <TableHead className="hidden md:table-cell">Certificate</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {verificationRequests.map((request) => (
                 <TableRow key={request.id}>
                    <TableCell>
                      <div className="font-medium">{request.translatorName}</div>
                      <div className="text-sm text-muted-foreground">{request.translatorId}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <ShieldQuestion className="h-4 w-4 text-muted-foreground" />
                        <span>{request.requestDetails}</span>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                        <Button variant="link" size="sm" asChild>
                            <a href="#" target="_blank" rel="noopener noreferrer">
                                <FileText className="mr-2 h-4 w-4"/>
                                View Document
                            </a>
                        </Button>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="default" size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleProfileRequest(request.id, 'approve')}>
                          <CheckCircle className="mr-2 h-4 w-4" /> Approve
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleProfileRequest(request.id, 'reject')}>
                          <XCircle className="mr-2 h-4 w-4" /> Reject
                        </Button>
                      </div>
                    </TableCell>
                 </TableRow>
              ))}
              {verificationRequests.length === 0 && (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        No pending profile update requests.
                    </TableCell>
                </TableRow>
            )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}