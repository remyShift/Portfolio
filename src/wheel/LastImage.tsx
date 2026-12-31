import { useLayoutEffect, useRef } from 'react';
import styles from './wheel.module.css';

interface LastImageProps {
  /** What the camera saw once in the miniature. */
  image: HTMLCanvasElement;
}

/** Stands in for the wheel while the portfolio starts under it: its scene is freed before anything moves again. */
export default function LastImage({ image }: LastImageProps) {
  const placeRef = useRef<HTMLDivElement>(null);

  // Why before the next image of the screen: the scene goes away at the same time, and the table would show between them.
  useLayoutEffect(() => {
    placeRef.current?.append(image);
    return () => image.remove();
  }, [image]);

  return <div ref={placeRef} className={styles.lastImage} />;
}
