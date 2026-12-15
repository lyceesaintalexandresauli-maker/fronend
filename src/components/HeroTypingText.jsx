import { createElement, useEffect, useState } from "react";
import "./HeroTypingText.css";

const prefersReducedMotion = () => (
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
);

function TypedPhrase({
  text,
  loop = false,
  typingSpeed = 45,
  deletingSpeed = 24,
  pauseDuration = 1800,
}) {
  const [visibleCharacters, setVisibleCharacters] = useState(() => prefersReducedMotion() ? text.length : 0);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;

    let characterIndex = 0;
    let deleting = false;
    let timeoutId;

    const advance = () => {
      if (!deleting && characterIndex < text.length) {
        characterIndex += 1;
        setVisibleCharacters(characterIndex);
        timeoutId = window.setTimeout(advance, typingSpeed);
      } else if (!deleting && loop) {
        timeoutId = window.setTimeout(() => {
          deleting = true;
          advance();
        }, pauseDuration);
      } else if (deleting && characterIndex > 0) {
        characterIndex -= 1;
        setVisibleCharacters(characterIndex);
        timeoutId = window.setTimeout(advance, deletingSpeed);
      } else if (deleting && loop) {
        timeoutId = window.setTimeout(() => {
          deleting = false;
          advance();
        }, pauseDuration / 3);
      }
    };

    timeoutId = window.setTimeout(advance, typingSpeed);

    return () => window.clearTimeout(timeoutId);
  }, [deletingSpeed, loop, pauseDuration, text, typingSpeed]);

  return (
    <>
      <span aria-hidden="true" className="hero-live-text-visible">
        {text.slice(0, visibleCharacters)}
        {(!prefersReducedMotion() && loop || visibleCharacters < text.length) && <span className="hero-live-text-caret" />}
      </span>
      <span className="hero-live-text-accessible">{text}</span>
    </>
  );
}

export default function HeroTypingText({
  text,
  className = "",
  as: Element = "p",
  loop = false,
  typingSpeed,
  deletingSpeed,
  pauseDuration,
}) {
  return createElement(
    Element,
    { className: `hero-live-text ${className}`.trim() },
    <TypedPhrase
      key={text}
      text={text}
      loop={loop}
      typingSpeed={typingSpeed}
      deletingSpeed={deletingSpeed}
      pauseDuration={pauseDuration}
    />
  );
}
