import { useEffect, useState } from 'react';
import { story } from '../utils/story';

// Returns the shared story state. 3D components read it every frame
// (no React state); DOM components can opt into a throttled progress value.
export function useScrollProgress({ reactive = false } = {}) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (!reactive) return undefined;
    let raf = 0;
    let last = -1;
    const tick = () => {
      const p = Math.round(story.t);
      if (p !== last) {
        last = p;
        setProgress(p / 100);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [reactive]);
  return { story, progress };
}
