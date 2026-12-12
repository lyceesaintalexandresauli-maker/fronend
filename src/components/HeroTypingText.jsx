import { useEffect, useState } from "react";
import "./HeroTypingText.css";

function TypedPhrase({ text }) {
  const [visibleCharacters, setVisibleCharacters] = useState(() => (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? text.length
      : 0
  ));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let characterIndex = 0;
    const intervalId = window.setInterval(() => {
      characterIndex += 1;
      setVisibleCharacters(characterIndex);
      if (characterIndex >= text.length) window.clearInterval(intervalId);
    }, 45);

    return () => window.clearInterval(intervalId);
  }, [text]);

  return (
    <>
      <span aria-hidden="true">
        {text.slice(0, visibleCharacters)}
        {visibleCharacters < text.length && <span className="hero-live-text-caret" />}
      </span>
      <span className="hero-live-text-accessible">{text}</span>
    </>
  );
}

export default function HeroTypingText({ text, className = "" }) {
  return (
    <p className={`hero-live-text ${className}`.trim()}>
      <TypedPhrase key={text} text={text} />
    </p>
  );
}
