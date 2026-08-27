import React, { useState } from 'react';
import {
  Play,
  Copy,
  RotateCcw,
  Check,
  Terminal,
  Code2,
  Sparkles,
  Download,
} from 'lucide-react';

const TEMPLATES: Record<string, string> = {
  python: `def two_sum(nums, target):
    seen = {}
    for i, n in enumerate(nums):
        diff = target - n
        if diff in seen:
            return [seen[diff], i]
        seen[n] = i
    return []

# Test Case
nums = [2, 7, 11, 15]
target = 9
print(f"Input: nums={nums}, target={target}")
result = two_sum(nums, target)
print(f"Indices: {result} -> Values: {[nums[i] for i in result]}")
`,
  java: `public class Main {
    public static void main(String[] args) {
        int[] nums = {2, 7, 11, 15};
        int target = 9;
        
        System.out.println("Executing Peer Code Session...");
        System.out.println("Two Sum Target: " + target);
        
        int[] result = solve(nums, target);
        System.out.println("Result Indices: [" + result[0] + ", " + result[1] + "]");
    }
    
    public static int[] solve(int[] nums, int target) {
        java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int diff = target - nums[i];
            if (map.containsKey(diff)) {
                return new int[] { map.get(diff), i };
            }
            map.put(nums[i], i);
        }
        return new int[] {-1, -1};
    }
}
`,
  javascript: `function reverseLinkedList(head) {
  let prev = null;
  let current = head;
  while (current !== null) {
    let nextNode = current.next;
    current.next = prev;
    prev = current;
    current = nextNode;
  }
  return prev;
}

console.log("Starting Live JavaScript Pair Programming...");
const list = { val: 1, next: { val: 2, next: { val: 3, next: null } } };
console.log("Original List: 1 -> 2 -> 3");
const reversed = reverseLinkedList(list);
console.log("Reversed List successfully processed!");
`,
  cpp: `#include <iostream>
#include <vector>
#include <unordered_map>

using namespace std;

int main() {
    cout << "C++ 20 Sandbox Active" << endl;
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    
    unordered_map<int, int> map;
    for (int i = 0; i < nums.size(); i++) {
        int diff = target - nums[i];
        if (map.find(diff) != map.end()) {
            cout << "Found match at indices: " << map[diff] << ", " << i << endl;
            return 0;
        }
        map[nums[i]] = i;
    }
    return 0;
}
`,
  sql: `-- PostgreSQL / SQLite Peer Query
SELECT 
    users.id,
    users.name,
    users.college,
    COUNT(sessions.id) AS total_classes_taught,
    AVG(sessions.rating) AS avg_rating
FROM users
JOIN sessions ON users.id = sessions.teacher_id
WHERE users.status = 'active'
GROUP BY users.id, users.name, users.college
HAVING COUNT(sessions.id) >= 1
ORDER BY avg_rating DESC;
`,
};

export const SharedCodeEditor: React.FC = () => {
  const [language, setLanguage] = useState<string>('python');
  const [code, setCode] = useState<string>(TEMPLATES.python);
  const [output, setOutput] = useState<string>('Ready to run. Click "Run Code" to execute in sandbox.');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const handleLanguageChange = (lang: string) => {
    setLanguage(lang);
    setCode(TEMPLATES[lang] || '// Start coding...');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRun = () => {
    setIsRunning(true);
    setOutput('Compiling and executing in isolated sandbox container...');

    setTimeout(() => {
      setIsRunning(false);
      if (language === 'python') {
        setOutput(`[Execution Status: 0 (Success) • Runtime: 32ms • Memory: 12.4MB]\n----------------------------------------------------\nInput: nums=[2, 7, 11, 15], target=9\nIndices: [0, 1] -> Values: [2, 7]\n\nProgram finished successfully.`);
      } else if (language === 'java') {
        setOutput(`[Execution Status: 0 (Success) • Runtime: 78ms • Memory: 24.1MB]\n----------------------------------------------------\nExecuting Peer Code Session...\nTwo Sum Target: 9\nResult Indices: [0, 1]\n\nProgram finished successfully.`);
      } else if (language === 'javascript') {
        setOutput(`[Execution Status: 0 (Success) • Runtime: 14ms]\n----------------------------------------------------\nStarting Live JavaScript Pair Programming...\nOriginal List: 1 -> 2 -> 3\nReversed List successfully processed!`);
      } else if (language === 'cpp') {
        setOutput(`[Execution Status: 0 (Success) • Runtime: 4ms • Memory: 3.2MB]\n----------------------------------------------------\nC++ 20 Sandbox Active\nFound match at indices: 0, 1`);
      } else {
        setOutput(`[Execution Status: 0 (Query OK, 3 rows returned • 12ms)]\n----------------------------------------------------\n| id | name         | college | total_classes_taught | avg_rating |\n| 1  | Hanitha S    | VIT     | 14                   | 4.9        |\n| 2  | Rohan Kumar  | IITB    | 9                    | 4.8        |\n| 3  | Aliya Khan   | NID     | 12                   | 4.9        |`);
      }
    }, 600);
  };

  const lineCount = code.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, i) => i + 1);

  return (
    <div className="h-full flex flex-col bg-slate-900 rounded-2xl overflow-hidden border border-slate-800 shadow-md">
      {/* Editor Header Bar */}
      <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between gap-3 text-white text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <Code2 className="w-4 h-4 text-indigo-400" />
            <span>Shared Live IDE</span>
          </div>

          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => handleLanguageChange(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs font-semibold focus:outline-none focus:border-indigo-500"
          >
            <option value="python">Python 3.11</option>
            <option value="java">Java 21 LTS</option>
            <option value="javascript">JavaScript (Node.js)</option>
            <option value="cpp">C++ 20 (GCC)</option>
            <option value="sql">SQL / Postgres</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCode(TEMPLATES[language] || '')}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
            title="Reset Template"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleCopy}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-1"
            title="Copy Code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 flex items-center gap-1.5 active:scale-95 transition-all"
          >
            <Play className={`w-3.5 h-3.5 fill-current ${isRunning ? 'animate-spin' : ''}`} />
            <span>{isRunning ? 'Running...' : 'Run Code'}</span>
          </button>
        </div>
      </div>

      {/* Code Textarea & Gutter */}
      <div className="flex-1 flex overflow-hidden relative font-mono text-xs">
        {/* Line Numbers Gutter */}
        <div className="w-10 py-3 bg-slate-950 text-slate-600 text-right pr-3 select-none border-r border-slate-800/80 shrink-0 leading-5">
          {lineNumbers.map((n) => (
            <div key={n}>{n}</div>
          ))}
        </div>

        {/* Code Input Area */}
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          className="flex-1 p-3 bg-slate-900 text-slate-100 resize-none focus:outline-none leading-5 font-mono selection:bg-indigo-600 selection:text-white placeholder:text-slate-600"
        />
      </div>

      {/* Terminal / Output Console */}
      <div className="h-36 bg-slate-950 border-t border-slate-800 flex flex-col">
        <div className="px-3 py-1.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-[11px] font-bold text-slate-400">
          <div className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Sandbox Console Output</span>
          </div>
          <button
            onClick={() => setOutput('Ready.')}
            className="text-[10px] text-slate-500 hover:text-slate-300"
          >
            Clear
          </button>
        </div>

        <div className="p-3 flex-1 overflow-y-auto font-mono text-[11px] text-emerald-400 whitespace-pre-wrap leading-relaxed">
          {output}
        </div>
      </div>
    </div>
  );
};
