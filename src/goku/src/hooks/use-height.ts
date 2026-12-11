import { useLayoutEffect, useState, type RefObject } from 'react';

/**
 * The element's border-box height in whole pixels, kept current with a ResizeObserver. Measured
 * before the first paint, so layout that depends on it doesn't jump.
 */
export function useHeight(ref: RefObject<HTMLElement | null>): number | null {
  const [height, setHeight] = useState<number | null>(null);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const measure = () => setHeight(Math.ceil(element.getBoundingClientRect().height));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return height;
}
