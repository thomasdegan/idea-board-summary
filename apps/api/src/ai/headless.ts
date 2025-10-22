import { anthropic } from './anthropic.js';
import { AI_PASS_SYSTEM_PROMPT, AI_PASS_USER_PROMPT } from './prompts/index.js';
import { AIResponseSchema } from '../schemas/index.js';

export interface AIResult {
  clusters: Array<{
    title: string;
    summary: string;
    ideaIds: string[];
  }>;
  idea_scores: Array<{
    id: string;
    novelty: number;
    feasibility: number;
  }>;
  overlaps: Array<{
    a: string;
    b: string;
    score: number;
    rationale: string;
  }>;
}

export async function runAIPass(
  boardName: string,
  ideas: Array<{ id: string; content: string; tags?: string[] }>
): Promise<AIResult> {
  try {
    // Truncate ideas to max 200 for performance
    const limitedIdeas = ideas.slice(0, 200);
    
    // Create compact JSON for Claude
    const compactIdeasJson = JSON.stringify(
      limitedIdeas.map(idea => ({
        id: idea.id,
        text: idea.content.substring(0, 512), // Truncate content
        tags: idea.tags || []
      }))
    );

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4000,
      temperature: 0.3,
      system: AI_PASS_SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: AI_PASS_USER_PROMPT(boardName, compactIdeasJson)
        }
      ]
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Clean the response text - remove markdown code blocks if present
    let cleanedText = content.text.trim();
    
    // Remove markdown code blocks (```json ... ```)
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    // Parse and validate the JSON response
    const jsonResponse = JSON.parse(cleanedText);
    const validatedResponse = AIResponseSchema.parse(jsonResponse);

    return validatedResponse;
  } catch (error) {
    console.error('AI Pass failed:', error);
    throw new Error(`AI Pass failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}