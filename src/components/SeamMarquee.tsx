"use client";
import { Sparkle } from "./Decor";
import { useLang } from "@/lib/i18n";

type Tone = "pink" | "yellow" | "sky" | "mint" | "peach";

export function SeamMarquee({ tone = "yellow", flip = false, inline = false }: { tone?: Tone; flip?: boolean; inline?: boolean }) {
  const { t } = useLang();
  const items = t("seam.items").split("|");
  const chunk = (
    <span className="marquee-chunk">
      {items.map(item => (
        <span className="marquee-item" key={item}>{item}<Sparkle className="marquee-star"/></span>
      ))}
    </span>
  );
  return (
    <div className={"seam" + (inline ? " seam-inline" : "")} aria-hidden="true">
      <div className={"seam-band seam-" + tone + (flip ? " seam-flip" : "")}>
        <div className="marquee-track">
          <span className="marquee-group">{chunk}{chunk}{chunk}</span>
          <span className="marquee-group">{chunk}{chunk}{chunk}</span>
        </div>
      </div>
    </div>
  );
}
