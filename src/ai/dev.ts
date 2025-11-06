'use server';

import { config } from 'dotenv';
config();

import '@/ai/flows/ai-coding-coach-chatbot.ts';
import '@/ai/flows/smart-learning-path-generator.ts';
import '@/ai/flows/ai-coder-resume-generator.ts';
import '@/ai/flows/contest-readiness-predictor.ts';
import '@/ai/flows/topic-proficiency-analyzer.ts';
import '@/ai/flows/problem-recommender.ts';
import '@/ai/flows/plagiarism-insight-flow.ts';
