"use client";

import React from "react";

export interface SujayFlowerProps {
  size?: number | string;
  className?: string;
  /** Default fill for petals/dots/center when not overridden individually */
  color?: string;
  /** Number of petals (0–8) filled solidly for scroll-progress indicator; undefined fills all */
  filledCount?: number;
  /** Fill color for unfilled petals/dots when `filledCount` is used */
  unfilledColor?: string;
  /** Fill color for filled petals/dots when `filledCount` is used */
  filledColor?: string;
  /** Center dot color override */
  centerColor?: string;
  /** Optional stroke for outline/progress petals */
  unfilledStroke?: string;
  strokeWidth?: number;
  /** Accessible label */
  title?: string;
  /** Forwarded ref to the root <svg> element */
  svgRef?: React.Ref<SVGSVGElement>;
}

/**
 * EXACT geometry from `d:\sujay-flower.svg` — NEVER redrawn or altered.
 * Preserves exact IDs: `#petal-1`..`#petal-8`, `#dot-1`..`#dot-8`, `#center`.
 */
const PETALS: ReadonlyArray<{ id: string; d: string }> = [
  {
    id: "petal-1",
    d: "M539.0,160.0 L458.2,240.5 L452.0,247.5 L446.2,256.0 L442.0,264.5 L438.0,277.8 L437.0,289.2 L436.2,290.5 L435.8,290.2 L458.8,345.5 L459.8,345.2 L538.5,424.2 L540.2,424.8 L620.2,345.0 L621.0,345.8 L644.0,290.5 L642.8,290.2 L641.5,278.2 L637.2,264.2 L633.5,256.5 L626.5,246.5 L540.5,160.0ZM539.5,219.2 L540.5,219.5 L593.5,272.5 L598.5,280.5 L600.8,288.5 L600.8,295.8 L599.8,300.8 L597.0,307.2 L594.2,311.2 L540.0,365.5 L539.0,365.2 L485.2,311.5 L481.2,305.0 L478.8,296.2 L478.8,288.5 L481.2,279.8 L485.8,272.8Z",
  },
  {
    id: "petal-2",
    d: "M808.5,271.0 L687.8,271.0 L680.8,271.8 L672.5,273.8 L662.2,277.8 L654.5,282.0 L644.0,290.5 L642.8,290.8 L620.5,344.8 L621.2,458.8 L733.8,458.8 L734.8,459.8 L789.8,437.0 L789.2,436.2 L797.2,426.2 L803.2,415.2 L806.8,405.0 L808.8,394.0ZM674.0,319.8 L680.5,315.5 L686.8,313.5 L692.2,312.8 L766.2,312.8 L767.0,313.5 L767.0,389.5 L764.2,399.5 L757.8,408.5 L749.0,414.5 L743.2,416.5 L739.2,417.0 L664.0,417.0 L663.0,416.0 L663.0,339.5 L663.8,335.2 L666.8,328.2 L669.2,324.5Z",
  },
  {
    id: "petal-3",
    d: "M789.2,436.0 L734.2,459.0 L734.5,460.0 L655.0,539.2 L654.8,540.2 L734.5,620.0 L734.2,621.0 L789.5,644.0 L790.0,643.0 L802.0,641.8 L815.2,637.8 L823.8,633.5 L833.2,627.0 L919.5,541.0 L919.8,539.2 L833.2,453.2 L825.2,447.5 L815.0,442.2 L802.5,438.5 L790.8,437.2ZM784.2,479.0 L791.2,479.0 L796.2,480.2 L802.2,482.8 L807.2,486.2 L860.5,539.8 L858.0,543.2 L807.8,593.5 L799.0,599.0 L791.2,601.0 L783.8,601.0 L778.8,600.0 L774.8,598.5 L768.2,594.5 L714.2,540.2 L714.2,539.5 L768.5,485.5 L776.2,481.0Z",
  },
  {
    id: "petal-4",
    d: "M621.2,621.0 L621.0,734.0 L620.2,734.8 L642.8,789.5 L643.5,789.2 L654.2,797.8 L662.8,802.5 L672.5,806.2 L685.2,808.8 L808.2,809.0 L809.0,808.2 L808.8,685.8 L806.8,675.0 L803.2,664.8 L797.2,653.5 L789.5,644.0 L790.0,643.0 L734.8,620.2 L733.8,621.0ZM663.8,663.0 L740.0,663.0 L744.5,663.8 L751.2,666.5 L758.8,672.5 L764.2,680.5 L767.0,690.5 L767.0,766.5 L766.2,767.2 L688.5,767.0 L678.8,763.5 L669.8,756.0 L665.0,748.0 L662.8,739.0 L662.8,664.5Z",
  },
  {
    id: "petal-5",
    d: "M539.8,655.0 L460.0,734.5 L459.0,734.2 L436.0,789.2 L437.0,790.2 L438.0,801.2 L440.2,810.2 L446.2,823.8 L454.5,835.2 L528.0,909.0 L539.0,919.8 L540.2,920.0 L621.2,839.5 L627.0,833.0 L631.8,826.5 L637.5,815.5 L641.8,801.5 L642.8,790.0 L644.0,789.5 L621.0,734.2 L619.8,734.5 L541.0,655.5ZM539.5,714.5 L541.2,715.2 L594.5,768.8 L599.8,778.5 L601.0,786.2 L600.8,792.2 L598.8,799.5 L593.5,807.8 L540.5,860.5 L539.2,860.5 L486.0,807.5 L480.8,799.0 L478.8,789.0 L479.8,779.5 L482.2,773.5 L485.5,768.2Z",
  },
  {
    id: "petal-6",
    d: "M458.2,621.0 L344.8,620.5 L290.2,643.0 L281.8,654.5 L277.5,662.0 L273.5,672.2 L271.0,684.5 L271.2,809.0 L394.2,808.8 L408.5,805.8 L418.0,802.0 L426.2,797.2 L435.8,789.2 L437.0,789.8 L459.8,734.8 L458.8,734.0ZM324.0,669.5 L331.0,665.2 L336.2,663.5 L341.8,662.8 L415.2,662.8 L416.5,663.5 L416.8,739.2 L414.5,748.2 L412.0,753.0 L407.5,758.5 L400.0,764.0 L389.8,767.0 L313.5,767.2 L312.5,766.2 L312.8,688.2 L315.2,680.5 L317.5,676.5Z",
  },
  {
    id: "petal-7",
    d: "M289.8,435.5 L289.2,437.0 L277.5,438.2 L264.8,442.0 L256.5,446.0 L246.8,452.8 L159.8,539.2 L160.2,541.2 L244.5,625.2 L256.2,633.8 L264.8,637.8 L278.2,641.8 L289.2,642.8 L290.2,643.2 L289.5,644.5 L345.8,621.0 L345.0,620.0 L424.8,540.2 L424.5,539.0 L345.2,460.0 L345.5,458.8ZM290.5,478.8 L301.0,480.0 L307.2,482.8 L311.2,485.5 L365.2,539.5 L363.8,542.0 L311.2,594.2 L303.2,599.0 L293.5,601.0 L287.5,600.8 L282.5,599.5 L277.5,597.2 L272.5,593.8 L219.2,540.5 L219.2,539.2 L272.0,486.2 L280.2,481.0Z",
  },
  {
    id: "petal-8",
    d: "M270.8,271.2 L271.0,395.2 L273.5,407.5 L277.5,418.0 L282.8,427.0 L290.0,436.0 L289.8,436.8 L345.0,459.5 L346.0,458.8 L458.8,458.2 L458.5,346.5 L459.5,345.0 L436.8,289.8 L436.2,290.5 L424.8,281.8 L415.0,276.8 L404.2,273.0 L394.2,271.2ZM313.0,313.0 L388.0,312.8 L399.5,315.8 L408.5,322.5 L411.8,326.5 L414.8,332.2 L416.8,341.0 L416.8,416.0 L416.0,417.0 L340.5,417.0 L330.5,414.5 L325.5,411.5 L320.2,407.0 L315.0,399.2 L312.8,391.5Z",
  },
];

const DOTS: ReadonlyArray<{ id: string; cx: number; cy: number; r: number }> = [
  { id: "dot-1", cx: 673.9, cy: 219.1, r: 27.2 },
  { id: "dot-2", cx: 863.5, cy: 408.7, r: 27.2 },
  { id: "dot-3", cx: 863.5, cy: 671.2, r: 27.2 },
  { id: "dot-4", cx: 673.9, cy: 860.8, r: 27.2 },
  { id: "dot-5", cx: 411.4, cy: 860.8, r: 27.2 },
  { id: "dot-6", cx: 221.8, cy: 671.2, r: 27.2 },
  { id: "dot-7", cx: 221.8, cy: 408.7, r: 27.2 },
  { id: "dot-8", cx: 411.4, cy: 219.1, r: 27.2 },
];

export function SujayFlower({
  size = 40,
  className = "",
  color = "currentColor",
  filledCount,
  unfilledColor = "rgba(14,14,14,0.14)",
  filledColor = "#E3593C",
  centerColor,
  unfilledStroke,
  strokeWidth = 0,
  title = "Nayak's Sujay emblem",
  svgRef,
}: SujayFlowerProps) {
  const isProgressMode = typeof filledCount === "number";

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="140 140 800 800"
      fill={color}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={title}
    >
      <g id="petals">
        {PETALS.map((petal, index) => {
          const isFilled = !isProgressMode || index < filledCount;
          return (
            <path
              key={petal.id}
              id={petal.id}
              data-petal-index={index}
              fillRule="evenodd"
              d={petal.d}
              fill={
                isProgressMode
                  ? isFilled
                    ? filledColor
                    : unfilledColor
                  : color
              }
              stroke={!isFilled && unfilledStroke ? unfilledStroke : "none"}
              strokeWidth={!isFilled && unfilledStroke ? strokeWidth : 0}
              style={{
                transition: isProgressMode
                  ? "fill 0.35s cubic-bezier(0.19, 1, 0.22, 1)"
                  : undefined,
              }}
            />
          );
        })}
      </g>
      <g id="dots">
        {DOTS.map((dot, index) => {
          const isFilled = !isProgressMode || index < filledCount;
          return (
            <circle
              key={dot.id}
              id={dot.id}
              data-dot-index={index}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              fill={
                isProgressMode
                  ? isFilled
                    ? filledColor
                    : unfilledColor
                  : color
              }
              style={{
                transition: isProgressMode
                  ? "fill 0.35s cubic-bezier(0.19, 1, 0.22, 1)"
                  : undefined,
              }}
            />
          );
        })}
      </g>
      <circle
        id="center"
        cx="539.9"
        cy="539.9"
        r="56.1"
        fill={centerColor ?? (isProgressMode ? filledColor : color)}
      />
    </svg>
  );
}
