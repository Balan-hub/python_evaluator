process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || "",
});

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export async function generateTestCases(problemStatement: string): Promise<TestCase[]> {
  const prompt = `
You are an expert programming instructor. I will give you a problem statement.
You need to generate exactly 10 diverse test cases for this problem.
The test cases must cover edge cases, typical cases, and large inputs if applicable.
Return the result strictly as a JSON array of objects. Each object must have exactly two keys: "input" and "expectedOutput".
The "input" should be a single string representing what would be provided via standard input (sys.stdin). If there are multiple lines of input, separate them with \\n.
The "expectedOutput" should be a single string representing the expected standard output (sys.stdout).
Do not include markdown blocks, just the raw JSON array.

Problem Statement:
${problemStatement}
`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2,
  });

  const content = response.choices[0].message.content || "[]";
  
  try {
    let cleanContent = content.trim();
    if (cleanContent.startsWith("\`\`\`json")) {
        cleanContent = cleanContent.substring(7);
    }
    if (cleanContent.endsWith("\`\`\`")) {
        cleanContent = cleanContent.substring(0, cleanContent.length - 3);
    }
    return JSON.parse(cleanContent.trim()) as TestCase[];
  } catch (e) {
    console.error("Failed to parse LLM output as JSON:", content);
    throw new Error("Failed to generate valid test cases format.");
  }
}
