export interface Answer {
  content: string;
  isGood: boolean;
}

export interface Question {
  title: string;
  answers: Answer[];
}

export interface TestGenerationResult {
  questions: Question[];
}

const LEVEL_DESCRIPTIONS: Record<string, string> = {
  I: "Rookie - Basic understanding and fundamental concepts",
  II: "Apprentice - Practical experience with common scenarios",
  III: "Specialist - Advanced knowledge and complex problem-solving",
  IV: "Expert - Deep expertise and architectural decisions",
  V: "GOAT - Mastery level with innovative solutions",
};

export async function generateTest(
  technology: string,
  level: string,
  category: string,
  questionCount: number = 10
): Promise<TestGenerationResult> {
  const apiKey = process.env.MISTRAL_API_KEY;

  if (!apiKey) {
    throw new Error(
      "MISTRAL_API_KEY is not set. Please add it to your .env file. " +
        "Get your API key from https://console.mistral.ai/"
    );
  }

  if (questionCount < 1 || questionCount > 100) {
    throw new Error(
      `Invalid question count: ${questionCount}. Must be between 1 and 100.`
    );
  }

  const levelDescription = LEVEL_DESCRIPTIONS[level] || LEVEL_DESCRIPTIONS.I;

  const prompt = `You are a technical assessment expert. Generate a comprehensive multiple-choice quiz for ${technology} (${category} category) at ${level} level (${levelDescription}).

Requirements:
- Generate exactly ${questionCount} questions
- Each question should present a real-world scenario or practical situation
- Questions should test practical knowledge appropriate for ${level} level
- Each question can have ONE or MULTIPLE correct answers (1 to n answers can be correct)
- Provide exactly 4 answer options per question
- Make questions challenging but fair
- Focus on practical application, not just theory

IMPORTANT FORMATTING RULES:
- Write answers as natural text paragraphs, NOT as code
- When you need to reference code, use inline code formatting with backticks: \`code here\`
- For longer code examples, use code blocks: \`\`\`language\ncode here\n\`\`\`
- DO NOT write entire answers as code - only wrap actual code snippets
- Use proper text formatting: write explanations, descriptions, and context as regular text
- Code should only appear within backticks or code blocks, never as the entire answer

Examples of GOOD formatting:
- "Use \`interface UserProfile\` to define the type structure"
- "Create a function like \`\`\`typescript\nfunction process(data: string): void {}\n\`\`\` to handle the data"
- "The \`UserProfile\` interface extends the base type"

Examples of BAD formatting (DO NOT DO THIS):
- Writing entire answers as code without explanation
- Using code syntax for non-code content

Return ONLY valid JSON in this exact format:
{
  "questions": [
    {
      "title": "A real-world scenario question about ${technology}",
      "answers": [
        { "content": "Answer option 1 with \`inline code\` when needed", "isGood": true },
        { "content": "Answer option 2 explaining concepts in natural language", "isGood": false },
        { "content": "Answer option 3 with code blocks \`\`\`typescript\ncode here\n\`\`\` for examples", "isGood": false },
        { "content": "Answer option 4", "isGood": true }
      ]
    }
  ]
}

Important:
- Each question must have exactly 4 answers
- At least 1 answer must be marked as "isGood": true (can be multiple)
- All content must be in English
- Make questions diverse and cover different aspects of ${technology}
- Answers should be written as natural text with code snippets properly formatted using backticks or code blocks`;

  try {
    const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "mistral-large-latest",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Mistral API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error("No content in Mistral API response");
    }

    const parsed = JSON.parse(content);

    // Validate structure
    if (!parsed.questions || !Array.isArray(parsed.questions)) {
      throw new Error("Invalid response format from Mistral API");
    }

    if (parsed.questions.length !== questionCount) {
      throw new Error(
        `Expected exactly ${questionCount} questions, got ${parsed.questions.length}`
      );
    }

    // Validate each question
    for (let i = 0; i < parsed.questions.length; i++) {
      const q = parsed.questions[i];
      if (!q.title || !q.answers || !Array.isArray(q.answers)) {
        throw new Error(
          `Invalid question format at index ${i}: missing title or answers`
        );
      }
      if (q.answers.length !== 4) {
        throw new Error(
          `Question ${i + 1} must have exactly 4 answers, got ${
            q.answers.length
          }`
        );
      }

      // Validate each answer
      for (let j = 0; j < q.answers.length; j++) {
        const answer = q.answers[j];
        if (!answer.content || typeof answer.isGood !== "boolean") {
          throw new Error(
            `Question ${i + 1}, Answer ${
              j + 1
            }: missing content or isGood boolean`
          );
        }
      }

      // Check at least one correct answer
      const correctAnswers = q.answers.filter((a: Answer) => a.isGood);
      if (correctAnswers.length === 0) {
        throw new Error(
          `Question ${i + 1} must have at least one correct answer`
        );
      }
    }

    return parsed as TestGenerationResult;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Failed to generate test with MistralAI");
  }
}
