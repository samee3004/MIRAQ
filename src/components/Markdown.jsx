import { useState, isValidElement, memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Check, Copy } from 'lucide-react';

function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  if (isValidElement(node)) return textOf(node.props.children);
  return '';
}

export function CopyButton({ getText, label = 'Copy', className = '' }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch { /* clipboard unavailable (insecure context) */ }
  };
  return (
    <button onClick={copy} className={`inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink ${className}`} aria-label={label}>
      {done ? <Check size={14} className="text-cyan" /> : <Copy size={14} />}
      {done ? 'Copied' : label}
    </button>
  );
}

function CodeBlock({ children }) {
  const code = isValidElement(children) ? children : null;
  const lang = /language-([\w-]+)/.exec(code?.props?.className || '')?.[1] || 'text';
  return (
    <div className="codeblock overflow-hidden rounded-xl border border-line">
      <div className="flex items-center justify-between border-b border-line bg-sunken px-4 py-2">
        <span className="font-mono text-xs text-muted">{lang}</span>
        <CopyButton getText={() => textOf(children).replace(/\n$/, '')} label="Copy code" />
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6">{children}</pre>
    </div>
  );
}

const components = {
  pre: CodeBlock,
  a: ({ node, ...p }) => <a {...p} target="_blank" rel="noopener noreferrer" />,
};

function Markdown({ children }) {
  return (
    <div className="prose-miraq">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]} components={components}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
export default memo(Markdown);
