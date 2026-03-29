import React, { useEffect, useState } from "react";

export default function GarronIntro({ onComplete }) {
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    // The last letter finishes vanishing right around 3.8 seconds
    const timer = setTimeout(() => {
      setFinished(true);
      if (onComplete) onComplete();
    }, 4000); 

    return () => clearTimeout(timer);
  }, [onComplete]);

  if (finished) return null;

  const word = "GARRON".split("");

  return (
    <div className="paper-intro-wrapper">
      <div className="paper-container">
        {word.map((letter, i) => (
          <span key={i} className="paper-letter">
            {letter}
          </span>
        ))}
      </div>
    </div>
  );
}