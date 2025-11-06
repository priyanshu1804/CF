'use server';

/**
 * @fileOverview An AI coding coach chatbot.
 *
 * - codingCoachChat - A function that handles the chatbot interaction.
 * - CodingCoachChatInput - The input type for the codingCoachChat function.
 * - CodingCoachChatOutput - The return type for the codingCoachChat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CodingCoachChatInputSchema = z.object({
  profileStats: z.string().describe('The profile statistics of the student.'),
  codingQuestion: z.string().describe('The coding question asked by the student.'),
});
export type CodingCoachChatInput = z.infer<typeof CodingCoachChatInputSchema>;

const CodingCoachChatOutputSchema = z.object({
  advice: z.string().describe('Personalized advice from the AI coding coach.'),
});
export type CodingCoachChatOutput = z.infer<typeof CodingCoachChatOutputSchema>;

export async function codingCoachChat(input: CodingCoachChatInput): Promise<CodingCoachChatOutput> {
  return codingCoachChatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'codingCoachChatPrompt',
  input: {schema: CodingCoachChatInputSchema},
  output: {schema: CodingCoachChatOutputSchema},
  prompt: `You are an AI coding coach, providing personalized advice to students based on their profile stats and coding questions.

Profile Stats: {{{profileStats}}}

Question: {{{codingQuestion}}}

Provide personalized advice based on the student's profile stats and question.`,
});

const codingCoachChatFlow = ai.defineFlow(
  {
    name: 'codingCoachChatFlow',
    inputSchema: CodingCoachChatInputSchema,
    outputSchema: CodingCoachChatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
