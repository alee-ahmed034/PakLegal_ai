import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { cleanAiText } from "@/lib/utils";

// dir="auto" lets each block follow its own script, so Urdu lines read right-to-left
// even when the rest of the page is in English (and vice versa).
const components: Components = {
  p: ({ node: _node, ...props }) => <p dir="auto" {...props} />,
  li: ({ node: _node, ...props }) => <li dir="auto" {...props} />,
  h1: ({ node: _node, ...props }) => <h1 dir="auto" {...props} />,
  h2: ({ node: _node, ...props }) => <h2 dir="auto" {...props} />,
  h3: ({ node: _node, ...props }) => <h3 dir="auto" {...props} />,
  td: ({ node: _node, ...props }) => <td dir="auto" {...props} />,
  th: ({ node: _node, ...props }) => <th dir="auto" {...props} />,
  a: ({ node: _node, ...props }) => (
    <a target="_blank" rel="noopener noreferrer" className="text-primary underline" {...props} />
  ),
  table: ({ node: _node, ...props }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-border/80">
      <table {...props} />
    </div>
  ),
};

export function MarkdownResult({ text }: { text: string }) {
  return (
    <div
      className="doc-result prose prose-sm max-w-none text-foreground break-words
      [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mt-6 [&_h1]:mb-2 [&_h1]:text-foreground
      [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mt-5 [&_h2]:mb-2.5 [&_h2]:text-foreground [&_h2]:border-b [&_h2]:border-border/70 [&_h2]:pb-1.5
      [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-1.5 [&_h3]:text-foreground
      [&_p]:mb-3 [&_p]:text-foreground
      [&_ul]:my-2.5 [&_ul]:ps-5 [&_ul]:list-disc
      [&_ol]:my-2.5 [&_ol]:ps-5 [&_ol]:list-decimal
      [&_li]:mb-1.5 [&_li]:text-foreground [&_li::marker]:text-primary
      [&_strong]:font-semibold [&_strong]:text-foreground
      [&_hr]:my-5 [&_hr]:border-border/70
      [&_blockquote]:rounded-e-lg [&_blockquote]:bg-primary/5 [&_blockquote]:border-s-4 [&_blockquote]:border-primary/50 [&_blockquote]:px-4 [&_blockquote]:py-2 [&_blockquote]:italic [&_blockquote]:text-muted-foreground
      [&_code]:bg-muted [&_code]:rounded-md [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-xs
      [&_table]:w-full [&_table]:text-sm [&_td]:border-t [&_td]:border-border/70 [&_td]:px-3 [&_td]:py-2 [&_th]:px-3 [&_th]:py-2 [&_th]:bg-muted/70 [&_th]:font-semibold
    "
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {cleanAiText(text)}
      </ReactMarkdown>
    </div>
  );
}
