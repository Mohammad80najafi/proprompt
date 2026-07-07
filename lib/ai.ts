import OpenAI from 'openai';

const openrouter = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
});

export async function analyzePrompt(promptContent: string) {
  const response = await openrouter.chat.completions.create({
    model: 'openai/gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are an AI prompt analyzer. Analyze the given prompt and provide:
1. A quality score from 0-100
2. Strengths of the prompt
3. Areas for improvement
4. Specific suggestions to enhance the prompt
5. Structure analysis (clarity, specificity, completeness)

Respond in JSON format with the following structure:
{
  "score": number,
  "strengths": string[],
  "improvements": string[],
  "suggestions": string[],
  "structure": {
    "clarity": number,
    "specificity": number,
    "completeness": number
  }
}`,
      },
      {
        role: 'user',
        content: `Analyze this prompt:\n\n${promptContent}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 1000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('No response from AI');

  try {
    return JSON.parse(content);
  } catch {
    return {
      score: 0,
      strengths: ['Unable to parse AI response'],
      improvements: [],
      suggestions: [],
      structure: { clarity: 0, specificity: 0, completeness: 0 },
    };
  }
}

export async function enhancePrompt(promptContent: string) {
  const response = await openrouter.chat.completions.create({
    model: 'openai/gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are an AI prompt enhancer. Your task is to improve the given prompt by:
1. Adding clarity and specificity
2. Including examples where appropriate
3. Adding constraints and guidelines
4. Improving structure and organization
5. Maintaining the original intent

Provide the enhanced prompt along with a brief explanation of what was improved.`,
      },
      {
        role: 'user',
        content: `Enhance this prompt:\n\n${promptContent}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  });

  return response.choices[0]?.message?.content || promptContent;
}

export async function generateSkillSuggestion(description: string) {
  const response = await openrouter.chat.completions.create({
    model: 'openai/gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are an AI skill generator. Based on the description provided, generate a comprehensive skill structure including:
1. Name and description
2. Detailed instructions
3. Workflow steps
4. Required dependencies

Respond in JSON format with the following structure:
{
  "name": string,
  "description": string,
  "instructions": string,
  "workflow": string,
  "dependencies": string[]
}`,
      },
      {
        role: 'user',
        content: `Generate a skill for: ${description}`,
      },
    ],
    temperature: 0.7,
    max_tokens: 1500,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('No response from AI');

  try {
    return JSON.parse(content);
  } catch {
    return {
      name: 'Generated Skill',
      description: description,
      instructions: content,
      workflow: '',
      dependencies: [],
    };
  }
}
