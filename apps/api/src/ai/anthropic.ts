import Anthropic from '@anthropic-ai/sdk';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables from project root
config({ path: '../../../.env' });

// Create anthropic client with lazy validation
let anthropicClient: Anthropic | null = null;

export const anthropic = new Proxy({} as Anthropic, {
  get(target, prop) {
    if (!anthropicClient) {
      if (!process.env.ANTHROPIC_API_KEY) {
        throw new Error('ANTHROPIC_API_KEY is required but not found in environment variables');
      }
      anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    }
    return anthropicClient[prop as keyof Anthropic];
  }
});