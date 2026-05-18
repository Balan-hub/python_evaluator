"use client";

import { useState } from "react";
import { Play, Code2, FileText, CheckCircle, XCircle, AlertCircle, Download } from "lucide-react";

interface ExecutionResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  error?: string;
  passed: boolean;
}

interface EvaluationResponse {
  score?: number;
  results?: ExecutionResult[];
  error?: string;
}

export default function Home() {
  const [problemStatement, setProblemStatement] = useState("");
  const [code, setCode] = useState("# Write your Python solution here\n# Use input() or sys.stdin for reading input\n# Use print() for output\n\nimport sys\n\ndef solve():\n    # Example: reading all input\n    # input_data = sys.stdin.read().strip()\n    pass\n\nif __name__ == '__main__':\n    solve()");
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResponse | null>(null);

  const handleDownloadReport = () => {
    if (!evaluation || !evaluation.results) return;

    const passedCount = evaluation.results.filter(r => r.passed).length;
    const failedCount = evaluation.results.length - passedCount;

    let report = `PYTHON EVALUATION REPORT\n`;
    report += `========================\n\n`;
    report += `Final Score: ${evaluation.score}%\n`;
    report += `Test Cases Passed: ${passedCount}\n`;
    report += `Test Cases Failed: ${failedCount}\n`;
    report += `Total Test Cases: ${evaluation.results.length}\n\n`;
    report += `TEST CASES DETAILS:\n`;
    report += `-------------------\n\n`;

    evaluation.results.forEach((res, idx) => {
      report += `Test Case ${idx + 1}: ${res.passed ? "PASS" : "FAIL"}\n`;
      report += `Input:\n${res.input || "(empty)"}\n`;
      report += `Expected Output:\n${res.expectedOutput || "(empty)"}\n`;
      if (!res.passed) {
        report += `Actual Output:\n${res.actualOutput || "(empty)"}\n`;
      }
      report += `\n`;
    });

    const blob = new Blob([report], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `evaluation_report_${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEvaluate = async () => {
    if (!problemStatement.trim() || !code.trim()) {
      alert("Please provide both a problem statement and python code.");
      return;
    }

    setLoading(true);
    setEvaluation(null);

    try {
      const response = await fetch("/api/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ problemStatement, code }),
      });

      const data = await response.json();
      setEvaluation(data);
    } catch (err) {
      setEvaluation({ error: "Failed to connect to the server." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <header>
        <h1>Python Evaluator AI</h1>
        <p className="subtitle">Automatically generate test cases and evaluate your logic.</p>
      </header>

      <div className="main-grid">
        <div className="card">
          <div className="card-header">
            <FileText className="icon" size={24} />
            <span>Problem Statement</span>
          </div>
          <textarea
            value={problemStatement}
            onChange={(e) => setProblemStatement(e.target.value)}
            placeholder="E.g., Write a program that takes a string from standard input and prints it in reverse."
          />
        </div>

        <div className="card">
          <div className="card-header">
            <Code2 className="icon" size={24} />
            <span>Python Code</span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck="false"
          />
        </div>
      </div>

      <button 
        className="btn-evaluate" 
        onClick={handleEvaluate}
        disabled={loading}
      >
        {loading ? (
          <>
            <Play className="spinner" size={24} />
            <span>Evaluating... (Generating tests & running code)</span>
          </>
        ) : (
          <>
            <Play size={24} />
            <span>Evaluate Code</span>
          </>
        )}
      </button>

      {evaluation && (
        <div className="results-section">
          {evaluation.error ? (
            <div className="card" style={{ borderColor: 'var(--error)' }}>
              <div className="card-header" style={{ color: 'var(--error)' }}>
                <AlertCircle size={24} />
                <span>Error</span>
              </div>
              <p>{evaluation.error}</p>
            </div>
          ) : (
            <>
              <div className="score-card">
                <h2>Total Score</h2>
                <div className={`score-value ${evaluation.score !== undefined && evaluation.score < 50 ? 'low' : ''}`}>
                  {evaluation.score}%
                </div>
                <p className="subtitle">
                  Passed {evaluation.results?.filter(r => r.passed).length} out of {evaluation.results?.length} test cases
                </p>
                <button className="btn-secondary" onClick={handleDownloadReport} style={{ marginTop: '1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Download size={18} /> Download Report
                </button>
              </div>

              <h3>Test Cases Breakdown</h3>
              <div className="test-cases-grid">
                {evaluation.results?.map((res, idx) => (
                  <div key={idx} className="test-case" style={{ borderColor: res.passed ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)' }}>
                    <div className="test-case-header">
                      <span>Test Case {idx + 1}</span>
                      <span className={`status-badge ${res.passed ? 'status-pass' : 'status-fail'}`}>
                        {res.passed ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <CheckCircle size={14} /> Pass
                          </span>
                        ) : (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <XCircle size={14} /> Fail
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="test-case-body">
                      <div className="io-block">
                        <div className="io-label">Input</div>
                        <div className="io-content">{res.input || '(empty)'}</div>
                      </div>
                      <div className="io-block">
                        <div className="io-label">Expected Output</div>
                        <div className="io-content">{res.expectedOutput || '(empty)'}</div>
                      </div>
                      {!res.passed && (
                        <div className="io-block">
                          <div className="io-label" style={{ color: 'var(--error)' }}>Actual Output</div>
                          <div className="io-content" style={{ borderColor: 'var(--error-bg)' }}>{res.actualOutput || '(empty)'}</div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
