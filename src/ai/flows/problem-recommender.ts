'use server';

/**
 * @fileOverview Recommends Codeforces problems based on user's weak topics.
 *
 * - recommendProblems - A function that recommends problems.
 * - ProblemRecommenderInput - The input type for the recommendProblems function.
 * - ProblemRecommenderOutput - The return type for the recommendProblems function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const ProblemRecommenderInputSchema = z.object({
  weakTopics: z.array(z.string()).describe('A list of topics the user is weak in.'),
  solvedProblems: z
    .array(z.string())
    .describe('A list of problem names the user has already solved.'),
});
export type ProblemRecommenderInput = z.infer<typeof ProblemRecommenderInputSchema>;

const RecommendedProblemSchema = z.object({
    name: z.string().describe('The name of the recommended problem, e.g., "A. Theatre Square".'),
    url: z.string().url().describe('The full URL to the problem on the Codeforces website.'),
    difficulty: z.number().optional().describe('The rating/difficulty of the problem.'),
});

const ProblemRecommenderOutputSchema = z.object({
  recommendations: z
    .array(RecommendedProblemSchema)
    .describe('A list of 3-5 recommended problems for the user to practice.'),
});
export type ProblemRecommenderOutput = z.infer<typeof ProblemRecommenderOutputSchema>;


export async function recommendProblems(
  input: ProblemRecommenderInput
): Promise<ProblemRecommenderOutput> {
  return problemRecommenderFlow(input);
}

const prompt = ai.definePrompt({
  name: 'problemRecommenderPrompt',
  input: { schema: ProblemRecommenderInputSchema },
  output: { schema: ProblemRecommenderOutputSchema },
  prompt: `You are an expert Codeforces problem recommender. Your goal is to help users improve by suggesting relevant problems based on their weaknesses.

User's weak topics: {{{json weakTopics}}}
Problems already solved by user: {{{json solvedProblems}}}

Recommend 3 to 5 specific, real problems from the Codeforces platform that will help the user improve in their weak areas.
- Prioritize problems with ratings between 800 and 1600.
- Do NOT recommend problems from the "solvedProblems" list.
- For each problem, provide its name, its full URL on the codeforces.com website, and its difficulty rating if known. The URL format is generally https://codeforces.com/problemset/problem/{contestId}/{index}.
- Choose a variety of problems across the weak topics.
`,
});

const problemRecommenderFlow = ai.defineFlow(
  {
    name: 'problemRecommenderFlow',
    inputSchema: ProblemRecommenderInputSchema,
    outputSchema: ProblemRecommenderOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
