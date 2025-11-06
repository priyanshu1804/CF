'use server';
/**
 * @fileOverview Analyzes user's Codeforces submissions to determine topic proficiency.
 *
 * - analyzeTopicProficiency - A function that analyzes topic proficiency.
 * - TopicProficiencyInput - The input type for the analyzeTopicProficiency function.
 * - TopicProficiencyOutput - The return type for the analyzeTopicProficiency function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TopicProficiencyInputSchema = z.object({
  submissions: z.array(
    z.object({
      id: z.number(),
      contestId: z.number().optional(),
      creationTimeSeconds: z.number(),
      relativeTimeSeconds: z.number(),
      problem: z.object({
        contestId: z.number().optional(),
        index: z.string(),
        name: z.string(),
        type: z.string(),
        points: z.number().optional(),
        rating: z.number().optional(),
        tags: z.array(z.string()),
      }),
      author: z.any(),
      programmingLanguage: z.string(),
      verdict: z.string().optional(),
      testset: z.string().optional(),
      passedTestCount: z.number(),
      memoryConsumedBytes: z.number(),
      timeConsumedMillis: z.number(),
    })
  ).describe("User's Codeforces submissions."),
});

export type TopicProficiencyInput = z.infer<typeof TopicProficiencyInputSchema>;

const TopicProficiencySchema = z.object({
  topic: z.string().describe('The topic name.'),
  proficiency: z
    .number()
    .describe(
      'The proficiency score from 0 to 100. 100 is most proficient.'
    ),
});

const TopicProficiencyOutputSchema = z.object({
  analysis: z
    .array(TopicProficiencySchema)
    .describe('The proficiency analysis for each topic.'),
});

export type TopicProficiencyOutput = z.infer<
  typeof TopicProficiencyOutputSchema
>;

export async function analyzeTopicProficiency(
  input: TopicProficiencyInput
): Promise<TopicProficiencyOutput> {
  return topicProficiencyAnalyzerFlow(input);
}

const topicProficiencyAnalyzerFlow = ai.defineFlow(
  {
    name: 'topicProficiencyAnalyzerFlow',
    inputSchema: TopicProficiencyInputSchema,
    outputSchema: TopicProficiencyOutputSchema,
  },
  async ({ submissions }) => {
    // 1. Calculate submission acceptance rate for each topic (tag).
    const topicStats: Record<string, { accepted: number; total: number }> = {};

    submissions.forEach(sub => {
      // Ignore submissions without a verdict
      if (!sub.verdict) {
        return;
      }
      
      sub.problem.tags.forEach(tag => {
        if (!topicStats[tag]) {
          topicStats[tag] = { accepted: 0, total: 0 };
        }
        topicStats[tag].total++;
        if (sub.verdict === 'OK') {
          topicStats[tag].accepted++;
        }
      });
    });

    // 2. Format the final analysis.
    const calculatedAnalysis = Object.entries(topicStats).map(
      ([topic, stats]) => {
        // Proficiency is the acceptance rate for submissions of that topic.
        const proficiency = stats.total > 0 ? (stats.accepted / stats.total) * 100 : 0;
        
        return { topic, proficiency };
      }
    );

    // 3. Sort by proficiency to find weakest areas easily
    const sortedAnalysis = calculatedAnalysis
        .sort((a, b) => a.proficiency - b.proficiency);
    
    // 4. Return only topic and proficiency, rounded to nearest integer.
    return { analysis: sortedAnalysis.map(({topic, proficiency}) => ({topic, proficiency: Math.round(proficiency)})) };
  }
);
