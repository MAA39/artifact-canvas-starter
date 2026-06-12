import ReactMarkdown from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

const allowedUrlProtocols = ["http:", "https:", "mailto:"];

function safeUrlTransform(url: string) {
  try {
    // 相対URLはアプリ内リンクとして許可する。
    if (url.startsWith("/") || url.startsWith("#")) return url;

    const parsed = new URL(url);
    return allowedUrlProtocols.includes(parsed.protocol) ? url : "#blocked";
  } catch {
    return "#blocked";
  }
}

export function MarkdownArtifact({ content }: { content: string }) {
  return (
    <article className="markdown-artifact" aria-label="Markdown artifact">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        urlTransform={safeUrlTransform}
        components={{
          a: ({ children, href }) => (
            <a href={href} target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
          code: ({ children, className }) => {
            const isBlock = typeof children === "string" && children.includes("\n");
            if (isBlock) {
              return <code className={className}>{children}</code>;
            }
            return <code className="inline-code">{children}</code>;
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
