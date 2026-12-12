"use client";

import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/lib/motion/reduced-motion";

export interface TypewriterProps {
  words: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  className?: string;
  startDelay?: number;
  active?: boolean;
}

export function Typewriter({
  words,
  typingSpeed = 75,
  deletingSpeed = 40,
  pauseDuration = 2200,
  className = "",
  startDelay = 0,
  active = true,
}: TypewriterProps) {
  const reducedMotion = useReducedMotion();
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState(() =>
    startDelay > 0 ? "" : (words[0] ? words[0].slice(0, 1) : "")
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [isStarted, setIsStarted] = useState(() => startDelay <= 0);

  const isMountedRef = useRef(true);
  const activeTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (activeTimerRef.current) {
        clearTimeout(activeTimerRef.current);
        activeTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || !active) {
      return;
    }

    if (!isStarted) {
      activeTimerRef.current = setTimeout(() => {
        if (isMountedRef.current) {
          setIsStarted(true);
        }
      }, startDelay);
      return () => {
        if (activeTimerRef.current) {
          clearTimeout(activeTimerRef.current);
          activeTimerRef.current = null;
        }
      };
    }

    const currentFullWord = words[currentWordIndex];

    const executeStep = () => {
      if (!isMountedRef.current) return;

      if (!isDeleting) {
        if (currentText === currentFullWord) {
          // Pause at end of word before starting to delete
          activeTimerRef.current = setTimeout(() => {
            if (isMountedRef.current) {
              setIsDeleting(true);
            }
          }, pauseDuration);
          return;
        }
        // Type next character
        activeTimerRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            setCurrentText(currentFullWord.substring(0, currentText.length + 1));
          }
        }, typingSpeed + (Math.random() * 20 - 10));
      } else {
        if (currentText === "") {
          // Finished deleting, proceed to next word
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % words.length);
          return;
        }
        // Delete previous character
        activeTimerRef.current = setTimeout(() => {
          if (isMountedRef.current) {
            setCurrentText(currentFullWord.substring(0, currentText.length - 1));
          }
        }, deletingSpeed);
      }
    };

    // Defer execution into a scheduled timeout rather than synchronous in-effect invocation
    const outerTimer = setTimeout(() => {
      executeStep();
    }, 16);

    return () => {
      clearTimeout(outerTimer);
      if (activeTimerRef.current) {
        clearTimeout(activeTimerRef.current);
        activeTimerRef.current = null;
      }
    };
  }, [currentText, isDeleting, currentWordIndex, words, typingSpeed, deletingSpeed, pauseDuration, reducedMotion, active, isStarted, startDelay]);

  // Find longest word to preserve layout width and prevent Cumulative Layout Shift (CLS)
  const longestWord = words.reduce(
    (longest, word) => (word.length > longest.length ? word : longest),
    ""
  );

  const displayText = reducedMotion ? (words[0] || "") : currentText;

  return (
    <span className={`inline-grid items-center font-mono select-none ${className}`}>
      {/* Invisible anchor maintaining fixed width */}
      <span className="invisible opacity-0 pointer-events-none select-none col-start-1 row-start-1" aria-hidden="true">
        {longestWord}
      </span>

      {/* Visible animated text */}
      <span className="col-start-1 row-start-1 inline-flex items-center">
        <span>{displayText}</span>
        <span
          className="inline-block w-[2px] h-[1.1em] ml-1 bg-[var(--accent-secondary)] animate-[pulse_1s_ease-in-out_infinite]"
          aria-hidden="true"
        />
      </span>
    </span>
  );
}
