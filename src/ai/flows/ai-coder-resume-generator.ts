'use server';

/**
 * @fileOverview Generates a coding profile summary highlighting strengths, weaknesses, and recommendations.
 *
 * - generateAICoderResume - A function that handles the resume generation process.
 * - AICoderResumeInput - The input type for the generateAICoderResume function.
 * - AICoderResumeOutput - The return type for the generateAICoderResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AICoderResumeInputSchema = z.object({
  name: z.string().describe('The name of the coder.'),
  solved: z.number().describe('The number of problems solved by the coder.'),
  strengths: z.array(z.string()).describe('The strengths of the coder (e.g., Math, Graphs).'),
  weaknesses: z.array(z.string()).describe('The weaknesses of the coder (e.g., DP, Greedy).'),
  recommendation: z.string().describe('A recommendation for the coder (e.g., Practice 3 DP problems/day).'),
});
export type AICoderResumeInput = z.infer<typeof AICoderResumeInputSchema>;

const AICoderResumeOutputSchema = z.object({
  resumeText: z.string().describe('The generated coding profile summary text.'),
});
export type AICoderResumeOutput = z.infer<typeof AICoderResumeOutputSchema>;

export async function generateAICoderResume(input: AICoderResumeInput): Promise<AICoderResumeOutput> {
  return aiCoderResumeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiCoderResumePrompt',
  input: {schema: AICoderResumeInputSchema},
  output: {schema: AICoderResumeOutputSchema},
  prompt: `Generate a short "coding profile summary" for the following coder:

Name: {{{name}}}
Solved: {{{solved}}} problems
Strengths: {{{strengths}}}
Weaknesses: {{{weaknesses}}}
Recommendation: {{{recommendation}}}

The summary should be a few sentences long and highlight the coder's skills.
`,
});

const aiCoderResumeFlow = ai.defineFlow(
  {
    name: 'aiCoderResumeFlow',
    inputSchema: AICoderResumeInputSchema,
    outputSchema: AICoderResumeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
