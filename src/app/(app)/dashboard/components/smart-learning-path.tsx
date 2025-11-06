"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { GraduationCap, LoaderCircle } from "lucide-react";
import {
  generateLearningPath,
  type LearningPathOutput,
} from "@/ai/flows/smart-learning-path-generator";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { type TopicProficiency } from "./topic-analysis-chart";

type SmartLearningPathProps = {
    topicProficiencies: TopicProficiency[];
    isLoading: boolean;
}

export default function SmartLearningPath({ topicProficiencies, isLoading: isDataLoading }: SmartLearningPathProps) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<LearningPathOutput | null>(null);
  const [weakTopics, setWeakTopics] = useState("");
  const [days, setDays] = useState(7);
  const { toast } = useToast();

  useEffect(() => {
    if (topicProficiencies.length > 0) {
        const sorted = [...topicProficiencies].sort((a, b) => a.proficiency - b.proficiency);
        const weakest = sorted.slice(0, 2).map(t => t.topic).join(', ');
        setWeakTopics(weakest);
    }
  }, [topicProficiencies]);


  const handleGeneration = async () => {
    if (!weakTopics) {
        toast({
            title: "No weak topics found",
            description: "Your topic analysis didn't reveal any specific weak areas to focus on.",
            variant: "destructive"
        });
        return;
    }

    setLoading(true);
    setResult(null);
    try {
      const output = await generateLearningPath({
        weakTopics,
        days,
      });
      setResult(output);
    } catch (error) {
      console.error("Error generating learning path:", error);
      toast({
        title: "Error",
        description: "Failed to generate learning path. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const parsePlan = (plan: string) => {
    return plan.split(/Day \d+:/).filter(part => part.trim() !== '').map((part, index) => ({
      day: `Day ${index + 1}`,
      tasks: part.trim(),
    }));
  };
  
  const isDisabled = isDataLoading || !topicProficiencies.length;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap />
          Smart Learning Path
        </CardTitle>
        <CardDescription>
          Generate a custom learning plan to improve your weak areas.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 min-h-[240px]">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="weak-topics">Weak Topics (AI-Detected)</Label>
            <Input
              id="weak-topics"
              placeholder="e.g., DP, Greedy"
              value={weakTopics}
              onChange={(e) => setWeakTopics(e.target.value)}
              disabled={loading || isDisabled}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="days">Days</Label>
            <Input
              id="days"
              type="number"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              disabled={loading || isDisabled}
            />
          </div>
        </div>
        {result?.learningPlan ? (
          <Accordion type="single" collapsible className="w-full">
            {parsePlan(result.learningPlan).map((item, index) => (
              <AccordionItem value={`item-${index}`} key={index}>
                <AccordionTrigger>{item.day}</AccordionTrigger>
                <AccordionContent>{item.tasks}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
            <div className="text-center text-muted-foreground pt-8">
                {isDataLoading ? "Analyzing topics..." : "Enter your weak topics or let the AI detect them."}
            </div>
        )}
      </CardContent>
      <CardFooter>
        <Button onClick={handleGeneration} disabled={loading || isDisabled} className="w-full">
          {loading ? (
            <LoaderCircle className="animate-spin" />
          ) : (
            "Generate Plan"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
