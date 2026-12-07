import type { MDXComponents } from "mdx/types";
import { Children, isValidElement } from "react";
import Image from "next/image";
import { blurProps } from "@/lib/images";
import { RiArrowRightUpLine } from "@remixicon/react";
import { PullQuote } from "@/components/motion/pull-quote";
import {
  Figure, Gallery, Shot, Device, BeforeAfter, Video, Flow, FlowStep, Prototype, Outcomes, Stat, Callout,
} from "@/components/mdx/blocks";

/**
 * MDX overrides and the case-study blocks (components/mdx/blocks.tsx).
 *
 * `showFigCaptions` controls whether a plain markdown image's alt text also
 * renders as a visible caption (case studies yes, posts no).
 */

export function makeMdxComponents(
  { showFigCaptions = true }: { showFigCaptions?: boolean } = {}
): MDXComponents {
  const Img = (props: React.ComponentProps<"img">) => {
    const src = typeof props.src === "string" ? props.src : "";
    return (
      <figure style={{ margin: "2em 0" }}>
        <Image
          src={src}
          // The caption below already carries this text; an alt as well would be
          // read twice, so the image is decorative when a caption renders.
          alt={showFigCaptions ? "" : props.alt || ""}
          width={1200}
          height={675}
          {...blurProps(src)}
          style={{
            width: "100%",
            height: "auto",
            borderRadius: "var(--radius-content)",
            display: "block",
            outline: "1px solid var(--image-outline)",
            outlineOffset: "-1px",
          }}
        />
        {showFigCaptions && props.alt && (
          <figcaption className="fig-label">
            <span className="fig-label-text">{props.alt}</span>
          </figcaption>
        )}
      </figure>
    );
  };

  // Unwrap paragraphs that only hold a block-level image so the <figure>
  // isn't nested inside a <p> (invalid HTML → hydration errors).
  const P = ({ children, ...props }: React.ComponentProps<"p">) => {
    const hasBlockImage = Children.toArray(children).some(
      (child) => isValidElement(child) && child.type === Img
    );
    return hasBlockImage ? <>{children}</> : <p {...props}>{children}</p>;
  };

  const Strong = (props: React.ComponentProps<"strong">) => <strong {...props} />;

  // Inside a pull quote, **bold** marks the salient phrase to run the
  // highlighter marker through — the rest of the quote stays plain. Swaps
  // <strong> for the .hl marker span rather than inventing new MDX syntax.
  const highlightBold = (node: React.ReactNode): React.ReactNode =>
    Children.map(node, (child) =>
      isValidElement<{ children?: React.ReactNode }>(child) && child.type === Strong
        ? <span className="hl">{child.props.children}</span>
        : child
    );

  return {
    h2: ({ children, ...props }) => (
      <h2 {...props}>
        {children}
      </h2>
    ),
    h3: (props) => <h3 {...props} />,
    p: P,
    ul: (props) => <ul {...props} />,
    ol: (props) => <ol {...props} />,
    li: (props) => <li {...props} />,
    strong: Strong,
    // Renders as a pull quote (large display text, with **bold** phrases
    // becoming a highlighter-marker draw-in on scroll). Unwrap the
    // auto-generated <p> so the marker spans can flow inline across lines
    // instead of nesting a block inside the quote.
    blockquote: ({ children }) => {
      const kids = Children.toArray(children).filter(
        (child) => typeof child !== "string" || child.trim() !== ""
      );
      const inner =
        kids.length === 1 &&
        isValidElement<{ children?: React.ReactNode }>(kids[0]) &&
        kids[0].type === P
          ? kids[0].props.children
          : children;
      return <PullQuote>{highlightBold(inner)}</PullQuote>;
    },
    em: (props) => <em {...props} />,
    // A link whose text ends in a literal "→" gets the external-link icon and
    // the hover underline instead of the raw arrow character.
    a: ({ className, children, ...props }) => {
      const kids = Children.toArray(children);
      const last = kids[kids.length - 1];
      const hasArrowSuffix = typeof last === "string" && /\s*→\s*$/.test(last);
      const content = hasArrowSuffix
        ? [
            ...kids.slice(0, -1),
            (last as string).replace(/\s*→\s*$/, ""),
          ]
        : kids;

      return (
        <a
          className={[
            "link-underline",
            hasArrowSuffix && "inline-flex items-center gap-1",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          {...props}
        >
          {content}
          {hasArrowSuffix && <RiArrowRightUpLine size={14} aria-hidden="true" />}
        </a>
      );
    },

    code: (props) => (
      <code
        style={{
          background: "var(--bg-secondary)",
          padding: "1px 6px",
          borderRadius: "var(--radius-content)",
          border: "1px solid var(--border-rule)",
          fontSize: "0.85em",
        }}
        {...props}
      />
    ),

    pre: (props) => (
      <pre
        style={{
          background: "var(--bg-secondary)",
          padding: "16px",
          borderRadius: "var(--radius-content)",
          border: "1px solid var(--border-rule)",
          overflowX: "auto",
          fontSize: "0.85em",
          margin: "1.5em 0",
        }}
        {...props}
      />
    ),

    hr: () => (
      <hr
        style={{
          border: "none",
          borderTop: "1px solid var(--border-rule)",
          margin: "2.5em 0",
        }}
      />
    ),

    img: Img,

    // Case-study blocks (documented in docs/case-studies.md).
    Figure, Gallery, Shot, Device, BeforeAfter, Video, Flow, FlowStep, Prototype, Outcomes, Stat, Callout,
  };
}

export const mdxComponents = makeMdxComponents();
