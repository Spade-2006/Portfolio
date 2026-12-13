/**
 * Ambient life for the dark sections: drifting fireflies and, optionally,
 * paper lanterns rising slowly in the background. Pure CSS animation; the
 * positions come from a fixed sequence so server and client markup match.
 */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export default function Night({ fireflies = 16, lanterns = 0 }: { fireflies?: number; lanterns?: number }) {
  return (
    <div className="night" aria-hidden="true">
      {Array.from({ length: fireflies }, (_, i) => (
        <i
          key={`f${i}`}
          className="firefly"
          style={
            {
              left: `${(rand(i, 1) * 100).toFixed(2)}%`,
              top: `${(rand(i, 2) * 100).toFixed(2)}%`,
              "--dx": `${((rand(i, 3) - 0.5) * 160).toFixed(0)}px`,
              "--dy": `${((rand(i, 4) - 0.5) * 120).toFixed(0)}px`,
              "--dur": `${(9 + rand(i, 5) * 10).toFixed(1)}s`,
              "--blink": `${(2 + rand(i, 6) * 3).toFixed(1)}s`,
              "--delay": `${(-rand(i, 7) * 12).toFixed(1)}s`,
            } as React.CSSProperties
          }
        />
      ))}
      {Array.from({ length: lanterns }, (_, i) => (
        <span
          key={`l${i}`}
          className="lantern"
          style={
            {
              left: `${(6 + ((i + rand(i, 8) * 0.6) / lanterns) * 88).toFixed(2)}%`,
              "--size": `${(0.6 + rand(i, 9) * 0.7).toFixed(2)}`,
              "--dur": `${(22 + rand(i, 10) * 16).toFixed(1)}s`,
              "--delay": `${(-rand(i, 11) * 30).toFixed(1)}s`,
              "--sway": `${((rand(i, 12) - 0.5) * 90).toFixed(0)}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
