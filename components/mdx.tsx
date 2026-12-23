import { CopyBlock } from "./Reader";
import type { MDXComponents } from "mdx/types";
import type { ReactNode } from "react";
import Link from "next/link";
import { slugify } from "@/lib/toc";

/** Flatten a heading's React children down to plain text so we can derive the
 *  same anchor id that lib/toc produces for the table of contents. */
function nodeText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (typeof node === "object" && "props" in node) {
    return nodeText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

export const mdxComponents: MDXComponents = {
  h1: (props) => (
    <h1
      className="mt-2 text-2xl font-bold text-textPrimary"
      {...props}
    />
  ),
  h2: ({ children, ...props }) => (
    <h2
      id={slugify(nodeText(children))}
      className="mt-10 mb-4 scroll-mt-28 border-b border-border pb-2 text-xl font-bold text-textPrimary"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3
      id={slugify(nodeText(children))}
      className="mt-8 mb-3 scroll-mt-28 text-lg font-semibold text-textPrimary"
      {...props}
    >
      {children}
    </h3>
  ),
  p: (props) => (
    <p className="my-4 text-base leading-relaxed text-textSecondary" {...props} />
  ),
  a: ({ href, children, ...props }) => {
    const isExternal = href?.startsWith("http");
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-bright"
          {...props}
        >
          {children}
        </a>
      );
    }
    return (
      <Link
        href={href ?? "#"}
        className="text-accent underline decoration-accent/40 underline-offset-2 hover:text-accent-bright"
        {...props}
      >
        {children}
      </Link>
    );
  },
  ul: (props) => (
    <ul className="my-4 list-disc space-y-2 pl-6 text-textSecondary" {...props} />
  ),
  ol: (props) => (
    <ol
      className="my-4 list-decimal space-y-2 pl-6 text-textSecondary"
      {...props}
    />
  ),
  li: (props) => <li className="leading-relaxed" {...props} />,
  blockquote: (props) => (
    <blockquote
      className="my-6 border-l-2 border-accent bg-surface/60 px-4 py-3 text-textSecondary"
      {...props}
    />
  ),
  pre: (props) => (
    <CopyBlock><pre
      className="overflow-x-auto rounded-lg border border-border bg-[#0d1016] p-4 font-mono text-sm leading-relaxed text-textPrimary"
      {...props}
    /></CopyBlock>
  ),
  code: (props) => {
    const inPre = (props as { "data-inline"?: string })["data-inline"];
    const { className, children, ...rest } = props as {
      className?: string;
      children?: React.ReactNode;
      "data-inline"?: string;
    };
    if (className && !inPre) {
      return (
        <code
          className={`rounded bg-surface2 px-1.5 py-0.5 font-mono text-[0.9em] text-accent ${className}`}
          {...rest}
        >
          {children}
        </code>
      );
    }
    return <code {...props} />;
  },
  hr: () => <hr className="my-8 border-border" />,
  img: (props) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="mx-auto my-6 block max-h-[520px] w-auto max-w-full rounded-lg border border-border bg-background"
      loading="lazy"
      alt=""
      {...props}
    />
  ),
};
