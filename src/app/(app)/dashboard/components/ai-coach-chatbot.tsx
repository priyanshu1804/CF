"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Bot, LoaderCircle, Send } from "lucide-react";
import {
  codingCoachChat,
  type CodingCoachChatOutput,
} from "@/ai/flows/ai-coding-coach-chatbot";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceHolderImages } from "@/lib/placeholder-images";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function AICoachChatbot() {
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const { toast } = useToast();
  const userAvatar = PlaceHolderImages.find((p) => p.id === "user-avatar");
  const aiAvatar = PlaceHolderImages.find((p) => p.id === "ai-avatar");


  const handleChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const newMessages: Message[] = [...messages, { role: "user", content: question }];
    setMessages(newMessages);
    setQuestion("");
    setLoading(true);

    try {
      const output = await codingCoachChat({
        profileStats:
          "Rating: 1531, Strengths: Math, Graphs. Weaknesses: DP, Greedy.",
        codingQuestion: question,
      });
      setMessages([...newMessages, { role: "assistant", content: output.advice }]);
    } catch (error) {
      console.error("Error with AI Coach:", error);
      toast({
        title: "Error",
        description: "The AI Coach is taking a break. Please try again later.",
        variant: "destructive",
      });
      // remove the user's message if the AI fails
      setMessages(messages);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-2xl"
          size="icon"
        >
          <Bot className="h-8 w-8" />
          <span className="sr-only">Open AI Coach</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] md:max-w-lg lg:max-w-2xl grid-rows-[auto_1fr_auto] h-[80vh] p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Bot /> AI Coach
          </DialogTitle>
          <DialogDescription>
            Ask me anything about your coding journey.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-full px-6">
          <div className="space-y-4 py-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 ${
                  message.role === "user" ? "justify-end" : ""
                }`}
              >
                {message.role === "assistant" && (
                   <Avatar className="h-8 w-8 border-2 border-primary">
                      <AvatarImage src={aiAvatar?.imageUrl} />
                      <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                )}
                <div
                  className={`rounded-lg p-3 text-sm ${
                    message.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted"
                  }`}
                >
                  <p>{message.content}</p>
                </div>
                 {message.role === "user" && (
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={userAvatar?.imageUrl} />
                      <AvatarFallback>You</AvatarFallback>
                    </Avatar>
                )}
              </div>
            ))}
            {loading && (
                <div className="flex items-start gap-3">
                    <Avatar className="h-8 w-8 border-2 border-primary">
                       <AvatarImage src={aiAvatar?.imageUrl} />
                      <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                    <div className="rounded-lg p-3 text-sm bg-muted flex items-center gap-2">
                       <LoaderCircle className="h-4 w-4 animate-spin" />
                       Thinking...
                    </div>
                </div>
            )}
          </div>
        </ScrollArea>
        <DialogFooter className="p-6 pt-2">
          <form onSubmit={handleChat} className="w-full flex items-center gap-2">
            <Input
              placeholder="How can I improve in DP?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              disabled={loading}
              autoComplete="off"
            />
            <Button type="submit" size="icon" disabled={loading}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
