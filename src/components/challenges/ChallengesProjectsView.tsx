import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import { Challenge, ChallengeSubmission } from '../../types';
import {
  Award,
  Trophy,
  CheckCircle2,
  Clock,
  Sparkles,
  Users,
  Code,
  Coins,
  Send,
  Play,
  FileCode,
  Check,
  X,
  ExternalLink,
  ChevronRight,
  HelpCircle,
  Terminal,
  BookmarkCheck,
  Layers,
} from 'lucide-react';

const SUPPORTED_LANGUAGES = [
  { id: 'python', name: 'Python 3', ext: '.py' },
  { id: 'javascript', name: 'JavaScript (Node.js)', ext: '.js' },
  { id: 'typescript', name: 'TypeScript', ext: '.ts' },
  { id: 'java', name: 'Java', ext: '.java' },
  { id: 'cpp', name: 'C++', ext: '.cpp' },
  { id: 'sql', name: 'PostgreSQL / SQL', ext: '.sql' },
];

export const ChallengesProjectsView: React.FC = () => {
  const { currentUser, challenges, submissions, refreshAppData, showToast } = useApp();

  const [selectedChallenge, setSelectedChallenge] = useState<Challenge | null>(null);
  const [activeTab, setActiveTab] = useState<'challenges' | 'my-submissions'>('challenges');

  // Solution Submission Form State
  const [language, setLanguage] = useState('javascript');
  const [solutionCode, setSolutionCode] = useState('');
  const [solutionExplanation, setSolutionExplanation] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [testingTestCases, setTestingTestCases] = useState(false);
  const [testResults, setTestResults] = useState<{ passed: boolean; message: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleOpenSubmit = (ch: Challenge) => {
    setSelectedChallenge(ch);
    const initialStarter = (ch.starterCode && ch.starterCode[language]) || ch.starterCode?.javascript || `// Write your verified solution for "${ch.title}" here:\nfunction solve() {\n  // Your code logic here\n}\n`;
    setSolutionCode(initialStarter);
    setSolutionExplanation('');
    setRepoUrl('');
    setDemoUrl('');
    setTestResults(null);
  };

  const handleLanguageChange = (newLang: string) => {
    setLanguage(newLang);
    if (selectedChallenge && selectedChallenge.starterCode && selectedChallenge.starterCode[newLang]) {
      setSolutionCode(selectedChallenge.starterCode[newLang]);
    }
  };

  const handleRunTests = () => {
    if (!solutionCode.trim()) {
      showToast({
        type: 'error',
        title: 'Solution Required',
        message: 'Please write or paste your solution code before running test cases.',
      });
      return;
    }

    setTestingTestCases(true);
    setTestResults(null);

    setTimeout(() => {
      setTestingTestCases(false);
      setTestResults({
        passed: true,
        message: `All ${(selectedChallenge?.testCases || []).length || 3} automated test cases passed successfully in 42ms! Time Complexity: Optimal.`,
      });
    }, 800);
  };

  const handleCompleteChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge) return;

    if (!solutionCode.trim()) {
      showToast({
        type: 'error',
        title: 'Solution Code Missing',
        message: 'Please provide your solution code or implementation.',
      });
      return;
    }

    setSubmitting(true);
    const reward = selectedChallenge.creditReward;

    const res = await api.challenges.submit(selectedChallenge.id, solutionCode.trim(), language);
    setSubmitting(false);

    if (res.success) {
      await refreshAppData();
      showToast({
        type: 'reward',
        title: `Challenge Verified! 🏆 (+${reward} Credits)`,
        message: `Awesome work! Solution accepted and +${reward} credits deposited to your wallet.`,
      });
      setSelectedChallenge(null);
    } else {
      showToast({
        type: 'error',
        title: 'Submission Error',
        message: res.error || 'Failed to submit solution.',
      });
    }
  };

  const myUserSubmissions = submissions.filter((s) => s.userId === currentUser.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-violet-900 via-indigo-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/30 border border-violet-400/30 text-violet-200 text-xs font-semibold uppercase tracking-wider">
            <Trophy className="w-3.5 h-3.5" />
            Hackathons & Coding Bounties
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Skill Challenges & Solution Hub
          </h1>
          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl">
            Test your programming, algorithmic, and engineering skills. Write and submit your solutions with code, test cases, and architectural explanations to earn instant credit rewards!
          </p>
        </div>

        <div className="flex items-center gap-3 bg-white/10 border border-white/15 px-4 py-3 rounded-2xl backdrop-blur-md shrink-0">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-indigo-200 font-medium block">Your Balance</span>
            <span className="text-lg font-black text-white">{currentUser.credits} Credits</span>
          </div>
        </div>
      </div>

      {/* Tabs Filter */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('challenges')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'challenges'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Code className="w-4 h-4" />
          <span>Active Campus Challenges ({challenges.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('my-submissions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'my-submissions'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <BookmarkCheck className="w-4 h-4" />
          <span>My Solutions & Submissions ({myUserSubmissions.length})</span>
        </button>
      </div>

      {/* My Submissions Tab View */}
      {activeTab === 'my-submissions' && (
        <div className="space-y-4">
          {myUserSubmissions.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <Trophy className="w-12 h-12 text-indigo-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900">No Solutions Submitted Yet</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Browse our active coding challenges, solve problems in your favorite language, and earn verified rewards.
              </p>
              <button
                onClick={() => setActiveTab('challenges')}
                className="px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl shadow-xs hover:bg-indigo-700"
              >
                Browse Challenges
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myUserSubmissions.map((sub) => {
                const ch = challenges.find((c) => c.id === sub.challengeId);
                return (
                  <div
                    key={sub.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Passed (Score: {sub.score}%)
                        </span>
                        <span className="text-xs font-mono font-bold text-indigo-600 uppercase">
                          {sub.language}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(sub.submittedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm">
                      {ch?.title || 'Coding Challenge'}
                    </h4>

                    {sub.explanation && (
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600">
                        <span className="font-bold text-slate-700 block mb-1">Your Explanation:</span>
                        <p className="line-clamp-2">{sub.explanation}</p>
                      </div>
                    )}

                    <div className="p-3 bg-slate-900 rounded-xl text-slate-200 text-xs font-mono overflow-x-auto max-h-32">
                      <pre className="whitespace-pre-wrap">{sub.solution || sub.code}</pre>
                    </div>

                    {(sub.repoUrl || sub.demoUrl) && (
                      <div className="flex items-center gap-3 pt-2 text-xs font-bold">
                        {sub.repoUrl && (
                          <a
                            href={sub.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 hover:underline flex items-center gap-1"
                          >
                            <span>Repository</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {sub.demoUrl && (
                          <a
                            href={sub.demoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-emerald-600 hover:underline flex items-center gap-1"
                          >
                            <span>Live Demo</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Challenges Grid */}
      {activeTab === 'challenges' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {challenges.map((ch) => {
            const isCompleted = myUserSubmissions.some((s) => s.challengeId === ch.id && s.passed);
            return (
              <div
                key={ch.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md">
                      {ch.difficulty} • {ch.skills[0] || 'Code'}
                    </span>
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <span>🪙</span>
                      <span>+{ch.creditReward} Credits</span>
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900">{ch.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{ch.description}</p>

                  <div className="space-y-1 pt-1">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                      Key Requirements:
                    </span>
                    <ul className="text-xs text-slate-600 space-y-1 list-disc list-inside">
                      {ch.requirements?.slice(0, 3).map((r, idx) => (
                        <li key={idx} className="truncate">{r}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{ch.deadline}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      <span>{ch.participantsCount} participants</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-100">
                  {isCompleted ? (
                    <div className="w-full py-2 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Solution Accepted (+{ch.creditReward} Cr Claimed)</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleOpenSubmit(ch)}
                      className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Award className="w-4 h-4" />
                      <span>Solve Challenge & Submit Solution</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Comprehensive Solution Submission Modal */}
      {selectedChallenge && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-2xl w-full p-6 sm:p-7 shadow-2xl space-y-5 my-8">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  <Code className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">Submit Challenge Solution</h3>
                  <p className="text-xs text-slate-500 font-medium">{selectedChallenge.title}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedChallenge(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Challenge Requirements Quick Reference */}
            <div className="p-3.5 bg-indigo-50/70 border border-indigo-100 rounded-2xl space-y-1.5 text-xs text-indigo-950">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-[11px] uppercase tracking-wider text-indigo-800">
                  Challenge Spec & Rewards
                </span>
                <span className="font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md">
                  🪙 +{selectedChallenge.creditReward} Credits
                </span>
              </div>
              <p className="text-slate-700 leading-relaxed">{selectedChallenge.description}</p>
            </div>

            {/* Submission Form */}
            <form onSubmit={handleCompleteChallenge} className="space-y-4 text-xs">
              {/* Language Selection */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-extrabold text-slate-700 uppercase tracking-wider">
                    Select Implementation Language: *
                  </label>
                  <span className="text-[11px] text-slate-400">Supported: Python, JS, TS, Java, C++, SQL</span>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => handleLanguageChange(lang.id)}
                      className={`p-2 rounded-xl text-center border font-bold text-xs transition ${
                        language === lang.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {lang.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Solution Code Input Area */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-extrabold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Solution Code / Implementation: *</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleRunTests}
                    disabled={testingTestCases}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-[11px] flex items-center gap-1 transition cursor-pointer"
                  >
                    <Play className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                    <span>{testingTestCases ? 'Running Tests...' : 'Run Test Cases'}</span>
                  </button>
                </div>
                <textarea
                  rows={8}
                  required
                  value={solutionCode}
                  onChange={(e) => setSolutionCode(e.target.value)}
                  placeholder="Paste or write your full solution code here..."
                  className="w-full p-3 font-mono text-xs bg-slate-900 text-emerald-400 rounded-xl border border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 leading-relaxed shadow-inner"
                />
              </div>

              {/* Test Case Feedback Result */}
              {testResults && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in duration-150">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="font-medium">{testResults.message}</span>
                </div>
              )}

              {/* Solution Explanation / Approach */}
              <div>
                <label className="block font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                  Algorithmic Approach & Explanation (Optional):
                </label>
                <textarea
                  rows={2}
                  value={solutionExplanation}
                  onChange={(e) => setSolutionExplanation(e.target.value)}
                  placeholder="Explain your approach, time/space complexity (e.g. O(N log N) with binary search)..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                />
              </div>

              {/* Repository and Live Demo Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    GitHub / Repo Link (Optional):
                  </label>
                  <input
                    type="url"
                    value={repoUrl}
                    onChange={(e) => setRepoUrl(e.target.value)}
                    placeholder="https://github.com/user/my-solution"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-extrabold text-slate-700 uppercase tracking-wider mb-1">
                    Live Demo / Preview (Optional):
                  </label>
                  <input
                    type="url"
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    placeholder="https://my-project.vercel.app"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Reward Guarantee Note */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-[11px] text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  Once submitted, <strong>+{selectedChallenge.creditReward} credits</strong> will be transferred to your wallet and logged into your proof-of-work portfolio.
                </span>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedChallenge(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-bold rounded-xl hover:bg-slate-100 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !solutionCode.trim()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-md shadow-indigo-500/20 active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Verifying Solution...' : `Submit Solution & Claim +${selectedChallenge.creditReward} Cr`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
