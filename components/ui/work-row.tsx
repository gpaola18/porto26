import Image from "next/image";
import Link from "next/link";
import { RiArrowRightLine } from "@remixicon/react";
import { blurProps } from "@/lib/images";

export interface WorkRowItem {
  href: string;
  title: string;
  description?: string;
  /** Left gutter: year for work, date for posts. */
  meta?: string;
  company?: string;
  role?: string;
  year?: string;
  image?: string;
}

interface WorkRowProps {
  item: WorkRowItem;
  /** Show the hero thumbnail (posts); the work archive runs type-only. */
  withThumb?: boolean;
}

/**
 * A row in the register — the ruled index used by /work's "Earlier work" and
 * the /posts list.
 *
 * Deliberately not a card. Plates, tinted hover boxes and trailing arrows
 * made every list on the site read as a blog roll where each entry carries
 * identical weight. A register is what a publication uses for its contents:
 * a mono index in a left gutter, the title carrying the row, nothing boxed.
 * Hover tints the whole row and reveals a trailing arrow — the same
 * affordance the featured tiles use — rather than ruling every row apart.
 */
export function WorkRow({ item, withThumb = false }: WorkRowProps) {
  const index = item.meta ?? item.year ?? "";

  return (
    <Link href={item.href} className="register-row group">
      <span className="register-index" aria-hidden="true">
        {index}
      </span>

      {withThumb && item.image && (
        <span className="register-thumb">
          <Image
            src={item.image}
            alt=""
            fill
            sizes="88px"
            style={{ objectFit: "cover" }}
            {...blurProps(item.image)}
          />
        </span>
      )}

      <span className="register-body">
        <span className="register-title">
          {item.title}
          <RiArrowRightLine
            size={16}
            aria-hidden="true"
            className="register-arrow"
          />
        </span>
        {item.description && (
          <span className="register-desc">{item.description}</span>
        )}
        {(item.company || item.role) && (
          <span className="register-credit">
            {item.company && (
              <span className="register-client">{item.company}</span>
            )}
            {item.company && item.role && (
              <span className="register-credit-sep">·</span>
            )}
            {item.role && <span className="register-role">
                {item.role}
              </span>}
          </span>
        )}
      </span>
    </Link>
  );
}
