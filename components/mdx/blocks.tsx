import Image from "next/image";
import { DeviceFrame, type DeviceColor } from "@/components/proto/device-frame";
import { blurProps } from "@/lib/images";
import { childProps, textOf } from "./children";
import { FlowView } from "./flow-view";
import { PrototypeEmbedView, type PrototypeEmbedProps } from "./prototype-embed";
import { BeforeAfter as BeforeAfterView } from "./before-after";
import { VideoBlock } from "./video-block";
import "./blocks.css";

/**
 * The case-study blocks. Each one is a plain tag in an .mdx file (see
 * docs/case-studies.md and content/work/sample-case-study.mdx). MDX runs with
 * JavaScript expressions off, so every prop is a plain string and list items
 * are child tags.
 */

type Size = "column" | "wide" | "full";

const imageStyle = {
  width: "100%",
  height: "auto",
  display: "block",
  borderRadius: "var(--radius-content)",
  outline: "1px solid var(--image-outline)",
  outlineOffset: "-1px",
} as const;

/** One image with an optional caption (the tag's text). `size` breaks it out of the text column. */
export function Figure({
  src, alt, size = "column", children,
}: { src: string; alt: string; size?: Size; children?: React.ReactNode }) {
  const caption = textOf(children);
  return (
    <figure className={`block-fig block-fig-${size}`}>
      <Image
        src={src}
        alt={alt}
        width={1600}
        height={1000}
        sizes={size === "column" ? "(max-width: 880px) 100vw, 880px" : "(max-width: 1088px) 100vw, 1088px"}
        {...blurProps(src)}
        style={imageStyle}
      />
      {caption && <figcaption className="fig-label-text">{caption}</figcaption>}
    </figure>
  );
}

/** A row of frames. Put `<Shot>` tags inside. `cols` is 2 (default) or 3. */
export function Gallery({ cols = "2", children }: { cols?: "2" | "3"; children?: React.ReactNode }) {
  return <div className={`block-gallery block-gallery-${cols}`}>{children}</div>;
}

export function Shot({ src, alt, children }: { src: string; alt: string; children?: React.ReactNode }) {
  const caption = textOf(children);
  return (
    <figure className="block-shot">
      <Image src={src} alt={alt} width={900} height={900} sizes="(max-width: 640px) 100vw, 440px" {...blurProps(src)} style={imageStyle} />
      {caption && <figcaption className="fig-label-text">{caption}</figcaption>}
    </figure>
  );
}

/** A screen inside a device. `kind` is "phone" (default), or "browser" for a wide screenshot. */
export function Device({
  src, alt, kind = "phone", color, width = "300", children,
}: { src: string; alt: string; kind?: "phone" | "browser"; color?: DeviceColor; width?: string; children?: React.ReactNode }) {
  const caption = textOf(children);
  return (
    <figure className="block-device">
      {kind === "phone" ? (
        <DeviceFrame width={Number(width)} color={color}>
          <Image src={src} alt={alt} fill sizes={`${width}px`} {...blurProps(src)} />
        </DeviceFrame>
      ) : (
        <div className="window">
          <div className="window-bar" aria-hidden="true">
            <span className="window-dot" /><span className="window-dot" /><span className="window-dot" />
          </div>
          <Image src={src} alt={alt} width={1600} height={1000} sizes="(max-width: 880px) 100vw, 880px" {...blurProps(src)} />
        </div>
      )}
      {caption && <figcaption className="fig-label-text">{caption}</figcaption>}
    </figure>
  );
}

export function BeforeAfter(props: React.ComponentProps<typeof BeforeAfterView>) {
  return <figure className="block-fig block-fig-column"><BeforeAfterView {...props} /></figure>;
}

/** A muted looping clip. `label` describes it for screen readers. */
export function Video({ src, poster, label, children }: { src: string; poster?: string; label: string; children?: React.ReactNode }) {
  const caption = textOf(children);
  return (
    <figure className="block-fig block-fig-wide">
      <VideoBlock src={src} poster={poster} label={label} />
      {caption && <figcaption className="fig-label-text">{caption}</figcaption>}
    </figure>
  );
}

/** A scroll-linked walk through screens: put `<FlowStep>` tags inside. */
export function Flow({ color, children }: { color?: DeviceColor; children?: React.ReactNode }) {
  const steps = childProps<{ src: string; alt: string; children?: React.ReactNode }>(children, FlowStep).map(
    (p) => ({ src: p.src, alt: p.alt, caption: textOf(p.children) })
  );
  return <FlowView steps={steps} color={color} />;
}
export function FlowStep(props: { src: string; alt: string; children?: React.ReactNode }) {
  void props; // never rendered on its own; Flow reads its props
  return null;
}

/** A live prototype: an in-repo path (`/prototypes/name`) or any https URL. */
export function Prototype(props: PrototypeEmbedProps & { height?: number | string }) {
  const { height, ...rest } = props;
  return <PrototypeEmbedView {...rest} height={height ? Number(height) : undefined} />;
}

/** A row of key numbers. Put `<Stat>` tags inside. */
export function Outcomes({ children }: { children?: React.ReactNode }) {
  return <div className="block-stats">{children}</div>;
}
export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="block-stat">
      <span className="block-stat-value">{value}</span>
      <span className="block-stat-label">{label}</span>
    </div>
  );
}

/** A short aside. */
export function Callout({ title, children }: { title?: string; children?: React.ReactNode }) {
  return (
    <aside className="block-callout">
      {title && <p className="block-callout-title">{title}</p>}
      <div>{children}</div>
    </aside>
  );
}
