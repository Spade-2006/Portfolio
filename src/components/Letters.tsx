import { Fragment } from "react";

/**
 * Splits text into per-letter spans (grouped by word so lines still wrap between
 * words). Each letter gets --c, its index counting from `from`, for staggering.
 */
export default function Letters({ text, from = 0 }: { text: string; from?: number }) {
  let n = from;
  const words = text.split(" ");
  return (
    <>
      {words.map((word, w) => (
        <Fragment key={w}>
          <span className="word">
            {Array.from(word).map((c, i) => (
              <span key={i} className="ch" style={{ "--c": n++ } as React.CSSProperties}>
                {c}
              </span>
            ))}
          </span>
          {w < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}
