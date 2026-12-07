import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./OverflowLabel.css";

type Props = {
  text: string;
  className?: string;
};

export default function OverflowLabel({ text, className = "" }: Props) {
  const clipRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    const clip = clipRef.current;
    const content = textRef.current;
    if (!clip || !content) return;

    const measure = () => {
      setOffset(Math.max(0, content.scrollWidth - clip.clientWidth));
    };

    const observer = new ResizeObserver(measure);
    observer.observe(clip);
    observer.observe(content);
    measure();

    return () => observer.disconnect();
  }, [text]);

  return (
    <span
      className={`overflow-label ${offset > 1 ? "overflowing" : ""} ${className}`}
      style={{ "--overflow-offset": `-${offset}px` } as CSSProperties}
      title={text}
    >
      <span className="overflow-label-clip" ref={clipRef}>
        <span className="overflow-label-text" ref={textRef}>
          {text}
        </span>
      </span>
    </span>
  );
}
