'use client';

import { useState, useRef, useEffect, type FormEvent, createContext, useContext, ReactNode } from 'react';
import {
  MessageSquare,
  Send,
  Loader2,
  User,
  Sparkles,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Slot } from '@radix-ui/react-slot';

interface Message {
  role: 'user' | 'bot';
  content: string;
}

interface FaqChatbotContextType {
  setIsOpen: (isOpen: boolean) => void;
}

const FaqChatbotContext = createContext<FaqChatbotContextType | null>(null);

export function FaqChatbotSheetTrigger({ children }: { children: ReactNode }) {
  const context = useContext(FaqChatbotContext);
  if (!context) {
    return null; // Or throw an error, depending on desired behavior
  }
  const { setIsOpen } = context;

  return <Slot onClick={() => setIsOpen(true)}>{children}</Slot>;
}

export function FaqChatbotSheet() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: input }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      const botMessage: Message = { role: 'bot', content: data.answer };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      console.error('Failed to fetch chat response:', error);
      const errorMessage: Message = {
        role: 'bot',
        content: "Sorry, I'm having trouble connecting. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const contextValue = { setIsOpen };

  return (
    <FaqChatbotContext.Provider value={contextValue}>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 z-50 h-16 w-16 rounded-full shadow-lg"
        aria-label="Open FAQ Chatbot"
      >
        <MessageSquare className="h-8 w-8" />
      </Button>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className="flex w-full flex-col sm:max-w-lg">
          <SheetHeader className="pr-10">
            <SheetTitle>FAQ Chatbot</SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-hidden">
            <ScrollArea className="h-full" ref={scrollAreaRef}>
              <div className="space-y-4 p-4">
                {messages.length === 0 && (
                   <div className="flex items-start gap-3 rounded-lg border bg-muted p-3">
                   <Avatar className="h-8 w-8 border">
                     <AvatarFallback>
                       <Sparkles className="h-4 w-4" />
                     </AvatarFallback>
                   </Avatar>
                   <p className="text-sm text-muted-foreground">
                    Hello! Ask me anything about our sworn translation services, like prices, document types, or the apostille process.
                   </p>
                 </div>
                )}
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`flex items-start gap-3 ${
                      message.role === 'user' ? 'justify-end' : ''
                    }`}
                  >
                    {message.role === 'bot' && (
                      <Avatar className="h-8 w-8 border">
                        <AvatarFallback>
                          <Sparkles className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-3 text-sm ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <p>{message.content}</p>
                    </div>
                    {message.role === 'user' && (
                      <Avatar className="h-8 w-8 border">
                        <AvatarFallback>
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8 border">
                      <AvatarFallback>
                        <Sparkles className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="max-w-[80%] rounded-lg bg-muted p-3 text-sm">
                      <Loader2 className="h-5 w-5 animate-spin" />
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
          <SheetFooter>
            <form onSubmit={handleSubmit} className="flex w-full items-center gap-2">
              <Input
                type="text"
                placeholder="Ask a question..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isLoading}
                className="flex-1"
              />
              <Button type="submit" disabled={isLoading} size="icon">
                {isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span className="sr-only">Send message</span>
              </Button>
            </form>
          </SheetFooter>
          <SheetClose
            onClick={() => setIsOpen(false)}
            className="absolute right-4 top-4"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </SheetClose>
        </SheetContent>
      </Sheet>
    </FaqChatbotContext.Provider>
  );
}
