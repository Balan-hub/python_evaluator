import { spawn } from "child_process";
import fs from "fs/promises";
import path from "path";
import os from "os";

export interface ExecutionResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  error?: string;
  passed: boolean;
}

export async function executePythonCode(code: string, testCases: {input: string, expectedOutput: string}[]): Promise<ExecutionResult[]> {
  const tmpDir = os.tmpdir();
  const filename = `eval_${Date.now()}_${Math.floor(Math.random() * 10000)}.py`;
  const filepath = path.join(tmpDir, filename);
  
  await fs.writeFile(filepath, code);

  const results: ExecutionResult[] = [];

  try {
    for (const testCase of testCases) {
      const result = await runSingleTestCase(filepath, testCase.input);
      
      const cleanExpected = testCase.expectedOutput.trim().replace(/\r\n/g, "\n");
      const cleanActual = result.output.trim().replace(/\r\n/g, "\n");
      
      const passed = !result.error && cleanActual === cleanExpected;

      results.push({
        input: testCase.input,
        expectedOutput: testCase.expectedOutput,
        actualOutput: result.error ? `Error:\n${result.error}` : result.output,
        passed,
      });
    }
  } finally {
    await fs.unlink(filepath).catch(console.error);
  }

  return results;
}

function runSingleTestCase(filepath: string, inputData: string): Promise<{output: string, error?: string}> {
  return new Promise((resolve) => {
    const pythonExec = process.platform === 'win32' ? 'python' : 'python3';
    
    const pyProcess = spawn(pythonExec, [filepath]);
    
    let output = "";
    let errorOutput = "";

    pyProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    pyProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    pyProcess.on("close", (code) => {
      if (code !== 0) {
        resolve({ output, error: errorOutput || `Process exited with code ${code}` });
      } else {
        resolve({ output });
      }
    });
    
    if (inputData) {
      pyProcess.stdin.write(inputData);
      if (!inputData.endsWith('\n')) {
          pyProcess.stdin.write('\n');
      }
    }
    pyProcess.stdin.end();

    setTimeout(() => {
      pyProcess.kill();
      resolve({ output, error: "Execution timed out (5 seconds limit)." });
    }, 5000);
  });
}
