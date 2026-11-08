import { useEffect, useState } from "react";
import "./HeroTypingText.css";

const HERO_PHRASE = "Welcome to Lycée St Alexandre Sauli de Muhura";

export default function HeroTypingText() {
  const [visibleCharacters, setVisibleCharacters] = useState(() => (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? HERO_PHRASE.length
      : 0
  ));

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    let characterIndex = 0;
    const intervalId = window.setInterval(() => {
      characterIndex += 1;
      setVisibleCharacters(characterIndex);
      if (characterIndex >= HERO_PHRASE.length) window.clearInterval(intervalId);
    }, 45);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <p className="hero-live-text">
      <span aria-hidden="true">
        {HERO_PHRASE.slice(0, visibleCharacters)}
        {visibleCharacters < HERO_PHRASE.length && <span className="hero-live-text-caret" />}
      </span>
      <span className="hero-live-text-accessible">{HERO_PHRASE}</span>
    </p>
  );
}
