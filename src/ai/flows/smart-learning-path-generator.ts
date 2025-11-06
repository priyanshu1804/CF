// A Genkit Flow that generates a personalized learning plan based on the user's weak topics.

'use server';

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

/**
 * @fileOverview Generates a smart learning path based on user's weak topics.
 *
 * - generateLearningPath - A function that generates a personalized learning plan.
 * - LearningPathInput - The input type for the generateLearningPath function.
 * - LearningPathOutput - The return type for the generateLearningPath function.
 */

const LearningPathInputSchema = z.object({
  weakTopics: z
    .string()
    .describe('A comma-separated list of topics the user is weak in.'),
  days: z
    .number()
    .describe('The number of days for which to generate the learning path.')
    .default(7),
});
export type LearningPathInput = z.infer<typeof LearningPathInputSchema>;

const LearningPathOutputSchema = z.object({
  learningPlan: z
    .string()
    .describe('A structured learning plan with daily tasks to improve weak areas.'),
});
export type LearningPathOutput = z.infer<typeof LearningPathOutputSchema>;

export async function generateLearningPath(input: LearningPathInput): Promise<LearningPathOutput> {
  return generateLearningPathFlow(input);
}

const learningPathPrompt = ai.definePrompt({
  name: 'learningPathPrompt',
  input: {schema: LearningPathInputSchema},
  output: {schema: LearningPathOutputSchema},
  prompt: `You are an AI coding coach. Generate a personalized learning plan for the user based on their weak topics.

Weak Topics: {{{weakTopics}}}
Number of Days: {{{days}}}

Generate a {{days}}-day learning plan that helps the user improve their skills in the specified weak topics. The plan should include specific problems, editorial readings, and coding challenges.  The plan should be structured, easy to follow, and AI-personalized. Be concise and to the point.

Example:
Day 1: 3 easy DP problems
Day 2: 2 graph problems + editorial reading
Day 3: 1 Div.2 A + 1 implementation challenge`,
});

const generateLearningPathFlow = ai.defineFlow(
  {
    name: 'generateLearningPathFlow',
    inputSchema: LearningPathInputSchema,
    outputSchema: LearningPathOutputSchema,
  },
  async input => {
    const {output} = await learningPathPrompt(input);
    return output!;
  }
);
