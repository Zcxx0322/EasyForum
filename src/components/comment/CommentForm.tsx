"use client";

import { useState, useCallback, useRef, type FormEvent } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeHighlight from "rehype-highlight";
import { cn } from "@/lib/utils";

interface CommentFormProps {
  postId: string;
  parentId?: string;
  replyToUsername?: string;
  initialContent?: string;
  onSubmit: (data: { postId: string; parentId?: string; content: string }) => void;
  onCancel?: () => void;
  className?: string;
}

// ── Markdown toolbar helpers ─────────────────────────────────────────────────

type ToolAction = "bold" | "italic" | "code" | "link" | "image" | "quote";

function applyMarkdown(
  textarea: HTMLTextAreaElement,
  action: ToolAction
): string {
  const { selectionStart, selectionEnd, value } = textarea;
  const selected = value.substring(selectionStart, selectionEnd);

  const wrappers: Record<ToolAction, [string, string]> = {
    bold: ["**", "**"],
    italic: ["*", "*"],
    code: ["`", "`"],
    link: ["[", "](url)"],
    image: ["![", "](url)"],
    quote: ["> ", ""],
  };

  const [before, after] = wrappers[action];

  let newText: string;
  let newCursor: number;

  if (selected) {
    newText =
      value.substring(0, selectionStart) +
      before +
      selected +
      after +
      value.substring(selectionEnd);
    newCursor = selectionStart + before.length + selected.length + after.length;
  } else {
    const placeholder =
      action === "link"
        ? "链接文字"
        : action === "image"
          ? "图片描述"
          : action === "quote"
            ? "引用内容"
            : "文本";
    newText =
      value.substring(0, selectionStart) +
      before +
      placeholder +
      after +
      value.substring(selectionEnd);
    newCursor = selectionStart + before.length + placeholder.length + after.length;
  }

  return newText;
}

// ── Toolbar button ──────────────────────────────────────────────────────────

function ToolbarButton({
  label,
  title,
  active,
  onClick,
}: {
  label: string;
  title: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      className={cn(
        "rounded px-1.5 py-0.5 text-xs font-medium transition-colors select-none",
        active
          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
          : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-700 dark:hover:text-zinc-300"
      )}
    >
      {label}
    </button>
  );
}

// ── CommentForm ──────────────────────────────────────────────────────────────

export function CommentForm({
  postId,
  parentId,
  replyToUsername,
  initialContent = "",
  onSubmit,
  onCancel,
  className,
}: CommentFormProps) {
  const [content, setContent] = useState(initialContent);
  const [preview, setPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleToolbarAction = useCallback((action: ToolAction) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const newText = applyMarkdown(textarea, action);
    setContent(newText);

    // Restore focus and cursor position after React re-render
    requestAnimationFrame(() => {
      textarea.focus();
      // Set cursor to the end of the inserted content
      const pos = newText.length;
      textarea.setSelectionRange(pos, pos);
    });
  }, []);

  const handleSubmit = useCallback(
    (e: FormEvent) => {
      e.preventDefault();
      const trimmed = content.trim();
      if (!trimmed) return;

      onSubmit({
        postId,
        parentId,
        content: trimmed,
      });

      setContent("");
      setPreview(false);
    },
    [content, postId, parentId, onSubmit]
  );

  // Ctrl+Enter to submit
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        const trimmed = content.trim();
        if (!trimmed) return;
        onSubmit({
          postId,
          parentId,
          content: trimmed,
        });
        setContent("");
        setPreview(false);
      }
    },
    [content, postId, parentId, onSubmit]
  );

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60",
        className
      )}
    >
      {/* Reply-to indicator */}
      {replyToUsername && (
        <div className="flex items-center justify-between px-4 pt-3 pb-0">
          <span className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 font-medium">
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3"
              />
            </svg>
            回复 @{replyToUsername}
          </span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
            >
              取消回复
            </button>
          )}
        </div>
      )}

      {/* Toolbar */}
      <div className="flex items-center gap-0.5 px-4 pt-3 pb-1 flex-wrap">
        <ToolbarButton
          label="B"
          title="加粗 (Ctrl+B)"
          onClick={() => handleToolbarAction("bold")}
        />
        <ToolbarButton
          label="I"
          title="斜体 (Ctrl+I)"
          onClick={() => handleToolbarAction("italic")}
        />
        <ToolbarButton
          label="<>"
          title="行内代码"
          onClick={() => handleToolbarAction("code")}
        />
        <ToolbarButton
          label="🔗"
          title="链接"
          onClick={() => handleToolbarAction("link")}
        />
        <ToolbarButton
          label="🖼"
          title="图片"
          onClick={() => handleToolbarAction("image")}
        />
        <ToolbarButton
          label="❝"
          title="引用"
          onClick={() => handleToolbarAction("quote")}
        />

        <div className="flex-1" />

        {/* Preview toggle */}
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className={cn(
            "rounded px-2 py-0.5 text-xs font-medium transition-colors",
            preview
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300"
              : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          )}
        >
          {preview ? "编辑" : "预览"}
        </button>
      </div>

      {/* Editor / Preview */}
      <div className="px-4 pt-2 pb-4">
        {preview ? (
          <div className="min-h-[120px] rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/50 p-3">
            {content.trim() ? (
              <div className="prose prose-sm prose-neutral dark:prose-invert max-w-none prose-p:text-zinc-800 dark:prose-p:text-zinc-300 prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-code:bg-zinc-100 dark:prose-code:bg-zinc-800 prose-code:px-1 prose-code:rounded prose-code:text-xs">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw, rehypeHighlight]}
                >
                  {content}
                </ReactMarkdown>
              </div>
            ) : (
              <p className="text-sm text-zinc-400 dark:text-zinc-500">
                暂无内容可预览
              </p>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              replyToUsername
                ? `回复 @${replyToUsername}...`
                : "写下你的评论... 支持 Markdown 语法"
            }
            rows={4}
            className={cn(
              "w-full resize-y rounded-lg border px-3 py-2.5 text-sm leading-relaxed",
              "bg-zinc-50 dark:bg-zinc-800/50",
              "border-zinc-200 dark:border-zinc-700",
              "text-zinc-900 dark:text-zinc-100",
              "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
              "focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500",
              "transition-colors"
            )}
          />
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 pb-3">
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
          支持 Markdown 语法 · Ctrl+Enter 快速提交
        </span>
        <div className="flex items-center gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-lg px-4 py-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              取消
            </button>
          )}
          <button
            type="submit"
            disabled={!content.trim()}
            className={cn(
              "rounded-lg px-5 py-1.5 text-sm font-medium transition-colors",
              content.trim()
                ? "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 active:scale-95"
                : "bg-zinc-200 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600 cursor-not-allowed"
            )}
          >
            发表
          </button>
        </div>
      </div>
    </form>
  );
}
