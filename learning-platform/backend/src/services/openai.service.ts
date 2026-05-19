import OpenAI from "openai";
import { env } from "../config/env";

const client = env.openaiApiKey ? new OpenAI({ apiKey: env.openaiApiKey }) : null;

export interface LessonInput {
  category: string;
  subCategory: string;
  prompt: string;
}

export async function generateLesson({ category, subCategory, prompt }: LessonInput): Promise<string> {
  const system =
    "You are an expert tutor. Produce a concise, structured lesson (intro, key concepts, examples, summary, 3 follow-up questions). Use markdown.";
  const user = `Category: ${category}\nSub-category: ${subCategory}\n\nLearner prompt:\n${prompt}`;

  if (!client) {
    return mockLesson(category, subCategory, prompt);
  }

  const completion = await client.chat.completions.create({
    model: env.openaiModel,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: 0.7,
  });

  return completion.choices[0]?.message?.content?.trim() ?? "";
}

function mockLesson(category: string, subCategory: string, prompt: string): string {
  return `# Lesson: ${subCategory} (${category})

> Mock response — set \`OPENAI_API_KEY\` to enable real AI lessons.

## Your prompt
${prompt}

## Key concepts
- Concept A — short explanation.
- Concept B — short explanation.
- Concept C — short explanation.

## Example
A worked example tied to "${prompt}".

## Summary
A short recap of what was covered.

## Follow-up questions
1. ...
2. ...
3. ...`;
}
