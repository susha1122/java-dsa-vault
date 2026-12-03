import { useState } from 'react';
import { Lightbulb, Pencil, Plus, Save, X } from 'lucide-react';
import type { FileNode, LearningSection, TopicMetadata } from '../../types/dsa';
import { createStarterLearningDocument } from '../../utils/tree';
import { InlineRichText } from './InlineRichText';
import { JavaCodeBlock } from './JavaCodeBlock';
import { MetadataBar } from './MetadataBar';

interface LearningViewProps {
  file: FileNode;
  onUpdateFile: (updated: FileNode) => void;
}

export function LearningView({ file, onUpdateFile }: LearningViewProps) {
  const doc = file.learning ?? createStarterLearningDocument(file.name);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(doc.title);
  const [subtitleDraft, setSubtitleDraft] = useState(doc.subtitle);
  const [showAddSection, setShowAddSection] = useState(false);
  const [newHeading, setNewHeading] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newFilename, setNewFilename] = useState('Solution.java');
  const [newCode, setNewCode] = useState('');

  const updateMetadata = (nextMetadata: TopicMetadata) => {
    onUpdateFile({
      ...file,
      updatedAt: 'Edited just now',
      metadata: nextMetadata,
    });
  };

  const handleSaveHeader = () => {
    onUpdateFile({
      ...file,
      updatedAt: 'Edited just now',
      learning: {
        ...doc,
        title: titleDraft.trim() || doc.title,
        subtitle: subtitleDraft.trim() || doc.subtitle,
      },
    });
    setIsEditingTitle(false);
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeading.trim() || !newBody.trim()) return;

    const nextIndex = String(doc.sections.length + 1).padStart(2, '0');
    const createdSection: LearningSection = {
      id: `sec-${Date.now().toString(36)}`,
      indexLabel: nextIndex,
      heading: newHeading.trim(),
      body: newBody.trim(),
      codeSnippet: newCode.trim()
        ? {
            filename: newFilename.trim() || 'Snippet.java',
            code: newCode,
          }
        : undefined,
    };

    onUpdateFile({
      ...file,
      updatedAt: 'Edited just now',
      learning: {
        ...doc,
        sections: [...doc.sections, createdSection],
      },
    });

    setNewHeading('');
    setNewBody('');
    setNewCode('');
    setShowAddSection(false);
  };

  return (
    <article className="mx-auto w-full max-w-[820px] px-5 pt-6 pb-20 sm:px-10">
      {/* Subtle Notion-style dotted cover banner */}
      <div className="relative mb-10">
        <div className="cover-dot-grid flex h-28 flex-col justify-end rounded-xl border border-white/[0.07] px-5 pb-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.14em] text-sky-400/90 uppercase">
              {doc.bannerTag}
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              {doc.bannerMeta}
            </span>
          </div>
        </div>

        <div className="absolute -bottom-5 left-5 flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-[#202025] text-xl shadow-lg shadow-black/40">
          {doc.emoji}
        </div>
      </div>

      {/* Prominent Header */}
      <div className="group mb-6">
        {isEditingTitle ? (
          <div className="space-y-3 rounded-xl border border-white/[0.1] bg-[#1a1a1e] p-4">
            <input
              type="text"
              value={titleDraft}
              onChange={(e) => setTitleDraft(e.target.value)}
              placeholder="Document title"
              className="w-full rounded-md bg-black/30 px-3 py-2 text-2xl font-bold text-zinc-50 outline-none ring-1 ring-white/[0.1] focus:ring-sky-500/60"
            />
            <textarea
              rows={2}
              value={subtitleDraft}
              onChange={(e) => setSubtitleDraft(e.target.value)}
              placeholder="Concise architectural summary"
              className="w-full resize-none rounded-md bg-black/30 px-3 py-2 text-[14px] text-zinc-300 outline-none ring-1 ring-white/[0.1] focus:ring-sky-500/60"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveHeader}
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-500/20 px-3 py-1.5 text-[12.5px] font-medium text-sky-300 ring-1 ring-sky-500/30 hover:bg-sky-500/30"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTitleDraft(doc.title);
                  setSubtitleDraft(doc.subtitle);
                  setIsEditingTitle(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-[12.5px] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-zinc-50 sm:text-[34px] sm:leading-[1.18]">
                {doc.title}
              </h1>
              <p className="mt-2.5 text-[15px] leading-relaxed text-zinc-400">
                {doc.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setTitleDraft(doc.title);
                setSubtitleDraft(doc.subtitle);
                setIsEditingTitle(true);
              }}
              title="Edit title and summary"
              className="mt-1 shrink-0 rounded-md p-1.5 text-zinc-500 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-white/[0.06] hover:text-zinc-200 focus-visible:opacity-100"
            >
              <Pencil className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Metadata Row */}
      <div className="mb-7">
        <MetadataBar metadata={file.metadata} onChange={updateMetadata} />
      </div>

      {/* Info Callout Box for Architectural Notes */}
      <section
        aria-label="Architectural note"
        className="mb-9 rounded-xl border border-white/[0.08] bg-[#1a1a1e] p-4 sm:p-5"
      >
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/20">
            <Lightbulb className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-[14px] font-semibold text-zinc-100">
              {doc.calloutTitle}
            </h2>
            <p className="mt-1.5 text-[13.5px] leading-[1.68] text-zinc-300/90">
              <InlineRichText text={doc.calloutBody} />
            </p>
          </div>
        </div>
      </section>

      {/* Rich-Text Sections & Java Code Blocks */}
      <div className="space-y-10">
        {doc.sections.map((section) => (
          <section key={section.id} className="space-y-4">
            <h2 className="flex items-baseline gap-2.5 text-xl font-semibold tracking-tight text-zinc-100">
              <span className="font-mono text-[15px] font-semibold text-sky-400">
                {section.indexLabel} //
              </span>
              <span>{section.heading}</span>
            </h2>

            <p className="text-[14.5px] leading-[1.72] text-zinc-300">
              <InlineRichText text={section.body} />
            </p>

            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pl-1">
                {section.bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[14px] leading-relaxed text-zinc-300"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400/80" />
                    <InlineRichText text={bullet} />
                  </li>
                ))}
              </ul>
            )}

            {section.codeSnippet && (
              <JavaCodeBlock
                filename={section.codeSnippet.filename}
                code={section.codeSnippet.code}
              />
            )}
          </section>
        ))}
      </div>

      {/* Clean inline Add Note / Snippet Form */}
      <div className="mt-12 border-t border-white/[0.06] pt-6">
        {!showAddSection ? (
          <button
            type="button"
            onClick={() => setShowAddSection(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-dashed border-white/[0.12] px-3.5 py-2 text-[13px] font-medium text-zinc-400 transition-colors hover:border-white/[0.22] hover:bg-white/[0.03] hover:text-zinc-200"
          >
            <Plus className="h-4 w-4 text-sky-400" />
            <span>Append Note &amp; Java Snippet</span>
          </button>
        ) : (
          <form
            onSubmit={handleAddSection}
            className="space-y-3 rounded-xl border border-white/[0.09] bg-[#18181c] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-zinc-200">
                New Note Section
              </span>
              <button
                type="button"
                onClick={() => setShowAddSection(false)}
                className="rounded p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <input
              type="text"
              required
              value={newHeading}
              onChange={(e) => setNewHeading(e.target.value)}
              placeholder="Section heading (e.g. Monotonic Stack Invariant)"
              className="w-full rounded-md border border-white/[0.08] bg-black/30 px-3 py-2 text-[13.5px] text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
            />

            <textarea
              required
              rows={3}
              value={newBody}
              onChange={(e) => setNewBody(e.target.value)}
              placeholder="Notes (wrap symbols in `backticks` for inline code pills)"
              className="w-full rounded-md border border-white/[0.08] bg-black/30 px-3 py-2 text-[13.5px] text-zinc-100 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
            />

            <div className="space-y-2">
              <input
                type="text"
                value={newFilename}
                onChange={(e) => setNewFilename(e.target.value)}
                placeholder="Java file label (optional, e.g. Solution.java)"
                className="w-full rounded-md border border-white/[0.08] bg-black/30 px-3 py-1.5 font-mono text-[12.5px] text-zinc-300 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
              />
              <textarea
                rows={4}
                value={newCode}
                onChange={(e) => setNewCode(e.target.value)}
                placeholder="Optional Java snippet..."
                className="w-full rounded-md border border-white/[0.08] bg-[#0e0e11] px-3 py-2 font-mono text-[12.5px] text-zinc-200 placeholder:text-zinc-600 focus:border-sky-500/50 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddSection(false)}
                className="rounded-md px-3 py-1.5 text-[12.5px] text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-md bg-sky-500/20 px-3.5 py-1.5 text-[12.5px] font-medium text-sky-300 ring-1 ring-sky-500/30 hover:bg-sky-500/30"
              >
                Add Section
              </button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
