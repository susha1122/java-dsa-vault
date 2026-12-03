import { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  Plus,
  X,
} from 'lucide-react';
import type {
  FileNode,
  QuestionDifficulty,
  QuestionItem,
  QuestionStatus,
  TopicMetadata,
} from '../../types/dsa';
import { JavaCodeBlock } from './JavaCodeBlock';
import { MetadataBar } from './MetadataBar';

interface QuestionsViewProps {
  file: FileNode;
  onUpdateFile: (updated: FileNode) => void;
}

const NEXT_STATUS: Record<QuestionStatus, QuestionStatus> = {
  Todo: 'Attempted',
  Attempted: 'Solved',
  Solved: 'Todo',
};

const DIFFICULTY_BADGE: Record<QuestionDifficulty, string> = {
  Easy: 'bg-emerald-500/10 text-emerald-400 ring-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-300 ring-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-400 ring-rose-500/20',
};

export function QuestionsView({ file, onUpdateFile }: QuestionsViewProps) {
  const questions = file.questions ?? [];
  const [filter, setFilter] = useState<'All' | QuestionDifficulty>('All');
  const [expandedId, setExpandedId] = useState<string | null>(
    questions[0]?.id ?? null
  );
  const [showAddForm, setShowAddForm] = useState(false);

  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('Medium');
  const [pattern, setPattern] = useState('');
  const [complexity, setComplexity] = useState('O(n) time · O(n) space');
  const [notes, setNotes] = useState('');

  const solvedCount = questions.filter((q) => q.status === 'Solved').length;

  const filteredQuestions =
    filter === 'All'
      ? questions
      : questions.filter((q) => q.difficulty === filter);

  const updateMetadata = (nextMetadata: TopicMetadata) => {
    onUpdateFile({
      ...file,
      updatedAt: 'Edited just now',
      metadata: nextMetadata,
    });
  };

  const handleCycleStatus = (questionId: string) => {
    const nextQuestions = questions.map((q) =>
      q.id === questionId ? { ...q, status: NEXT_STATUS[q.status] } : q
    );
    onUpdateFile({
      ...file,
      updatedAt: 'Edited just now',
      questions: nextQuestions,
    });
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const created: QuestionItem = {
      id: `q-${Date.now().toString(36)}`,
      title: title.trim(),
      difficulty,
      pattern: pattern.trim() || 'Core Pattern',
      complexity: complexity.trim() || 'O(n) time · O(1) space',
      status: 'Todo',
      notes: notes.trim() || 'Add time/space tradeoffs and Java edge cases.',
    };

    onUpdateFile({
      ...file,
      updatedAt: 'Edited just now',
      questions: [...questions, created],
    });

    setTitle('');
    setPattern('');
    setNotes('');
    setShowAddForm(false);
    setExpandedId(created.id);
  };

  return (
    <div className="mx-auto w-full max-w-[820px] px-5 pt-8 pb-20 sm:px-10">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 text-[11.5px] font-medium text-zinc-400">
            <span>📝</span>
            <span>Practice &amp; Recall Sheet</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">
            {file.name.replace(/^📝\s*/, '')}
          </h1>
          <p className="mt-1.5 text-[14px] text-zinc-400">
            Track problem mastery, pattern recognition, and OpenJDK reference solutions.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#18181c] px-3.5 py-2">
          <span className="text-[12px] text-zinc-400">Solved</span>
          <span className="font-mono text-[15px] font-semibold text-emerald-400">
            {solvedCount}/{questions.length}
          </span>
        </div>
      </div>

      <div className="mb-7">
        <MetadataBar metadata={file.metadata} onChange={updateMetadata} />
      </div>

      {/* Filter Pills + Add Trigger */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.07] bg-[#18181b] p-1">
          {(['All', 'Easy', 'Medium', 'Hard'] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setFilter(level)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                filter === level
                  ? 'bg-white/[0.1] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.04] px-3 py-1.5 text-[12.5px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.08]"
        >
          <Plus className="h-3.5 w-3.5 text-sky-400" />
          <span>Add Question</span>
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddQuestion}
          className="mb-5 space-y-3 rounded-xl border border-white/[0.09] bg-[#18181c] p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-zinc-200">
              Add Practice Question
            </span>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Problem title (e.g. Subarray Sum Equals K)"
              className="sm:col-span-2 rounded-md border border-white/[0.08] bg-black/30 px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
            />
            <select
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as QuestionDifficulty)
              }
              className="rounded-md border border-white/[0.08] bg-[#141417] px-3 py-2 text-[13px] text-zinc-200 focus:border-sky-500/50 focus:outline-none"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="Pattern (e.g. Prefix Sum + HashMap)"
              className="rounded-md border border-white/[0.08] bg-black/30 px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
            />
            <input
              type="text"
              value={complexity}
              onChange={(e) => setComplexity(e.target.value)}
              placeholder="Complexity (e.g. O(n) time · O(n) space)"
              className="rounded-md border border-white/[0.08] bg-black/30 px-3 py-2 font-mono text-[12.5px] text-zinc-200 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
            />
          </div>

          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Key invariant or Java gotcha..."
            className="w-full rounded-md border border-white/[0.08] bg-black/30 px-3 py-2 text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-md px-3 py-1.5 text-[12.5px] text-zinc-400 hover:bg-white/[0.06]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-emerald-500/20 px-3.5 py-1.5 text-[12.5px] font-medium text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/30"
            >
              Save Question
            </button>
          </div>
        </form>
      )}

      {/* Question Rows */}
      <div className="divide-y divide-white/[0.06] overflow-hidden rounded-xl border border-white/[0.08] bg-[#18181b]/60">
        {filteredQuestions.length === 0 ? (
          <div className="px-4 py-8 text-center text-[13px] text-zinc-500">
            No questions match this filter yet.
          </div>
        ) : (
          filteredQuestions.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div key={item.id} className="transition-colors hover:bg-white/[0.02]">
                <div className="flex items-center gap-3 px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleCycleStatus(item.id)}
                    title={`Status: ${item.status} (click to cycle)`}
                    className="shrink-0 text-zinc-400 transition-transform active:scale-95"
                  >
                    {item.status === 'Solved' ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
                    ) : item.status === 'Attempted' ? (
                      <Clock className="h-4.5 w-4.5 text-amber-400" />
                    ) : (
                      <Circle className="h-4.5 w-4.5 text-zinc-600 hover:text-zinc-400" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : item.id)
                    }
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                    )}

                    <span className="truncate text-[13.5px] font-medium text-zinc-100">
                      {item.number ? `${item.number}. ` : ''}
                      {item.title}
                    </span>
                  </button>

                  <span className="hidden rounded bg-white/[0.04] px-2 py-0.5 text-[11.5px] text-zinc-400 sm:inline">
                    {item.pattern}
                  </span>

                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${DIFFICULTY_BADGE[item.difficulty]}`}
                  >
                    {item.difficulty}
                  </span>
                </div>

                {isExpanded && (
                  <div className="space-y-3 border-t border-white/[0.05] bg-black/20 px-4 py-3.5 pl-12">
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="rounded bg-white/[0.05] px-2 py-0.5 font-mono text-sky-300">
                        {item.complexity}
                      </span>
                      <span className="text-zinc-500">
                        Status: <strong className="text-zinc-300">{item.status}</strong>
                      </span>
                    </div>

                    <p className="text-[13.5px] leading-relaxed text-zinc-300">
                      {item.notes}
                    </p>

                    {item.javaSolution && (
                      <JavaCodeBlock
                        filename={item.javaSolution.filename}
                        code={item.javaSolution.code}
                      />
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
