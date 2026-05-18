import { NextResponse } from "next/server";
import { generateTestCases } from "@/lib/openai";
import { executePythonCode } from "@/lib/pythonRunner";

export async function POST(req: Request) {
  try {
    const { problemStatement, code } = await req.json();

    if (!problemStatement || !code) {
      return NextResponse.json({ error: "Missing problemStatement or code" }, { status: 400 });
    }

    if (!process.env.OPENAI_API_KEY) {
        return NextResponse.json({ error: "OpenAI API Key is not configured." }, { status: 500 });
    }

    const testCases = await generateTestCases(problemStatement);
    
    if (!testCases || testCases.length === 0) {
        return NextResponse.json({ error: "Failed to generate test cases." }, { status: 500 });
    }

    const executionResults = await executePythonCode(code, testCases);

    const passedCount = executionResults.filter(r => r.passed).length;
    const score = Math.round((passedCount / testCases.length) * 100);

    return NextResponse.json({
      score,
      results: executionResults,
    });
    
  } catch (error: any) {
    console.error("Evaluation error:", error);
    return NextResponse.json({ error: error.message || "An unexpected error occurred" }, { status: 500 });
  }
}
