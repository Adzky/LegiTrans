
import {
  FileText,
  ArrowRight,
  FileSignature,
  Stamp,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const howItWorks = [
  {
    icon: <FileText className="mb-4 h-12 w-12 text-accent" />,
    step: 'Step 1',
    title: 'Submit Your Document',
    description:
      "Create an order, upload your document, and select your desired languages. Get an instant cost estimate with our AI-powered tool.",
  },
  {
    icon: <FileSignature className="mb-4 h-12 w-12 text-accent" />,
    step: 'Step 2',
    title: 'Translation in Progress',
    description:
      'A verified sworn translator begins working on your document. You can track the progress in real-time from your client dashboard.',
  },
  {
    icon: <Stamp className="mb-4 h-12 w-12 text-accent" />,
    step: 'Step 3',
    title: 'Receive Certified Translation',
    description:
      'Download your completed, digitally stamped, and certified translation. Ready for any official requirement.',
  },
];

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero');

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-2 lg:gap-12 xl:gap-16">
              <div className="flex flex-col justify-center space-y-4">
                <h1 className="font-headline text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                  Sworn Translations,
                  <br />
                  <span className="text-primary">Simplified & Secured</span>
                </h1>
                <p className="max-w-[600px] text-lg text-muted-foreground md:text-xl">
                  LegiTrans provides a seamless platform for legally-valid sworn translations. Connect with certified translators and manage your official documents with confidence and ease.
                </p>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Button asChild size="lg">
                    <Link href="/client/new-request">
                      Get a Free Quote
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/register">Become a Translator</Link>
                  </Button>
                </div>
              </div>
              <div className="relative hidden lg:block">
                {heroImage && (
                   <Image
                      src={heroImage.imageUrl}
                      alt={heroImage.description}
                      width={600}
                      height={400}
                      className="mx-auto aspect-video overflow-hidden rounded-xl object-cover object-center sm:w-full"
                      data-ai-hint={heroImage.imageHint}
                    />
                )}
              </div>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          className="w-full bg-muted py-12 md:py-24 lg:py-32"
        >
          <div className="container px-4 md:px-6">
            <div className="mb-12 text-center">
              <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                How It Works
              </h2>
              <p className="mx-auto mt-4 max-w-[700px] text-lg text-muted-foreground md:text-xl">
                A streamlined process for your peace of mind.
              </p>
            </div>
            <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-3 md:gap-12">
              {howItWorks.map((item) => (
                <div key={item.step} className="flex flex-col items-center text-center">
                  {item.icon}
                  <h3 className="text-xl font-bold">{item.title}</h3>
                  <p className="mt-2 text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        <section
          id="document-generator-promo"
          className="w-full bg-background py-12 md:py-24 lg:py-32"
        >
            <div className="container flex flex-col items-center text-center px-4 md:px-6">
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                    AI Document Generator
                </h2>
                <p className="mx-auto mt-4 max-w-[700px] text-lg text-muted-foreground md:text-xl">
                    Need a standard legal or administrative document? Instantly generate contracts, certificates, and more with our powerful AI tool.
                </p>
                <Button asChild size="lg" className="mt-6">
                    <Link href="/document-generator">
                        Generate a Document
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
        </section>

        <section
          id="document-verification-promo"
          className="w-full bg-muted py-12 md:py-24 lg:py-32"
        >
            <div className="container flex flex-col items-center text-center px-4 md:px-6">
                 <div className="mb-4 rounded-full bg-primary/10 p-3">
                    <ShieldCheck className="h-10 w-10 text-primary" />
                </div>
                <h2 className="font-headline text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">
                    AI Document Verification
                </h2>
                <p className="mx-auto mt-4 max-w-[700px] text-lg text-muted-foreground md:text-xl">
                   Ensure accuracy across translations. Upload two documents, and our AI will pinpoint any semantic differences, providing you with a detailed comparison.
                </p>
                <Button asChild size="lg" className="mt-6">
                    <Link href="/document-verification">
                        Verify Documents
                        <ArrowRight className="ml-2 h-5 w-5" />
                    </Link>
                </Button>
            </div>
        </section>


      </main>
      <Footer />
    </div>
  );
}

    