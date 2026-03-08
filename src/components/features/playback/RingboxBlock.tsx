"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { RingboxContent, StoryTheme } from "@/types/story";

interface RingboxBlockProps {
  content: RingboxContent;
  theme: StoryTheme;
}

export function RingboxBlock({ content, theme }: RingboxBlockProps) {
  const [open, setOpen] = useState(false);
  const boxColor = content.boxColor || "#85D1D0";
  const delay = content.autoOpenDelay ?? 2700;

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  const speed = 1;

  // Darken helper for box shading
  const darken = (hex: string, amount: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.max(0, (num >> 16) - amount);
    const g = Math.max(0, ((num >> 8) & 0x00ff) - amount);
    const b = Math.max(0, (num & 0x0000ff) - amount);
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, "0")}`;
  };

  const lighten = (hex: string, amount: number) => {
    const num = parseInt(hex.replace("#", ""), 16);
    const r = Math.min(255, (num >> 16) + amount);
    const g = Math.min(255, ((num >> 8) & 0x00ff) + amount);
    const b = Math.min(255, (num & 0x0000ff) + amount);
    return `#${(r << 16 | g << 8 | b).toString(16).padStart(6, "0")}`;
  };

  const borderColor = darken(boxColor, 60);
  const innerDark = darken(boxColor, 100);

  return (
    <div className="flex flex-col items-center justify-center py-12">
      {/* Ring Box */}
      <div className="relative">
        {/* Box Top */}
        <div>
          {/* Lid */}
          <div
            style={{
              transition: `all ${1.5 * speed}s ease`,
              transitionDelay: open ? `${1 * speed}s` : "0s",
              position: "relative",
              zIndex: 30,
              borderTopLeftRadius: "0.5rem",
              borderTopRightRadius: "0.5rem",
              width: "15rem",
              height: open ? "0rem" : "8rem",
              borderBottom: open ? "none" : `2px solid ${borderColor}80`,
              backgroundColor: open ? innerDark : boxColor,
              overflow: "hidden",
            }}
          >
            {/* Decorative line */}
            <div
              style={{
                transition: `all ${2 * speed}s ease`,
                position: "absolute",
                top: open ? "0.5rem" : "1rem",
                left: 0,
                right: 0,
                height: "1px",
                borderBottom: open ? "none" : `2px solid ${borderColor}`,
              }}
            />
          </div>

          {/* Lid inner (opens up) */}
          <div
            style={{
              position: "relative",
              zIndex: 40,
              transition: `all ${3 * speed}s ease`,
              marginTop: open ? "-1.5rem" : "0rem",
              width: "15rem",
              height: open ? "13rem" : "0rem",
              borderRadius: open ? "1.5rem" : "0rem",
              backgroundColor: innerDark,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                transition: `all ${2 * speed}s ease`,
                position: "absolute",
                top: open ? "0.7rem" : "0.3rem",
                bottom: 0,
                left: "0.7rem",
                right: "0.7rem",
                borderTopLeftRadius: "1rem",
                borderTopRightRadius: "1rem",
                borderBottomLeftRadius: open ? "1.5rem" : "0rem",
                borderBottomRightRadius: open ? "1.5rem" : "0rem",
                backgroundColor: "rgba(4, 14, 20)",
              }}
            />
          </div>
        </div>

        {/* Box Bottom */}
        <div className="relative">
          {/* Ring wrapper / cushion */}
          <div
            style={{
              position: "absolute",
              transition: `all ${2 * speed}s ease`,
              zIndex: 50,
              top: open ? "-1.7rem" : "0rem",
              left: "0.5rem",
              right: "0.5rem",
              bottom: "6rem",
              borderTopLeftRadius: "1rem",
              borderTopRightRadius: "1rem",
              backgroundColor: "rgba(64, 67, 75, 1)",
            }}
          />

          {/* Wedding Ring */}
          <div
            style={{
              transition: `all ${3 * speed}s ease`,
              position: "absolute",
              zIndex: 45,
              left: "50%",
              transform: "translateX(-50%)",
              top: open ? "-4.3rem" : "-1rem",
              width: "4.3rem",
              height: "4.3rem",
              border: `5px solid ${open ? "rgba(218,218,218,0.47)" : "transparent"}`,
              borderRadius: "100%",
            }}
          >
            {/* Diamond */}
            <div
              style={{
                transition: `all ${3 * speed}s ease`,
                opacity: open ? 1 : 0,
                position: "absolute",
                left: "50%",
                transform: "translateX(-50%)",
                top: "-1.4rem",
                // CSS triangle diamond shape
                borderStyle: "solid",
                borderColor: "transparent transparent #D0F2FD transparent",
                borderWidth: "0 5px 5px 5px",
                height: 0,
                width: "10px",
                boxSizing: "content-box",
              }}
            >
              {/* Diamond bottom triangle */}
              <div
                style={{
                  position: "absolute",
                  top: "5px",
                  left: "-5px",
                  width: 0,
                  height: 0,
                  borderStyle: "solid",
                  borderColor: "#C3E7F5 transparent transparent transparent",
                  borderWidth: "14px 12px 0 12px",
                }}
              />
            </div>
          </div>

          {/* Box bottom top section */}
          <div
            style={{
              position: "relative",
              zIndex: 60,
              width: "15rem",
              height: "5rem",
              backgroundColor: boxColor,
              borderBottomLeftRadius: "0.75rem",
              borderBottomRightRadius: "0.75rem",
              borderTop: `1px solid ${lighten(boxColor, 20)}`,
              borderBottom: `2px solid ${borderColor}`,
            }}
          >
            {/* Toggle Button */}
            <button
              type="button"
              onClick={() => setOpen(!open)}
              aria-label={open ? "Close ring box" : "Open ring box"}
              style={{
                cursor: "pointer",
                position: "absolute",
                left: "50%",
                top: "33%",
                zIndex: 10,
                backgroundColor: "#c0c0c0",
                transform: "translate(-50%, -50%)",
                borderRadius: "100%",
                border: "0.5px solid rgba(0, 0, 0, 0.3)",
                width: "2rem",
                height: "2rem",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  zIndex: 10,
                  width: "1.25rem",
                  height: "1.25rem",
                  borderRadius: "100%",
                  left: "50%",
                  top: "50%",
                  transform: "translate(-50%, -50%)",
                  backgroundColor: "rgba(0, 0, 0, 0.4)",
                  border: "0.5px solid rgba(0, 0, 0, 0.7)",
                  display: "block",
                }}
              >
                <span
                  style={{
                    borderRadius: "100%",
                    position: "absolute",
                    zIndex: 10,
                    width: "1rem",
                    height: "1rem",
                    left: "50%",
                    top: "50%",
                    transform: "translate(-50%, -50%)",
                    backgroundColor: "#d3d3d3",
                    display: "block",
                  }}
                />
              </span>
            </button>
          </div>

          {/* Box bottom bottom section */}
          <div
            style={{
              backgroundColor: boxColor,
              position: "relative",
              width: "15rem",
              height: "2rem",
              marginTop: "-1rem",
              borderBottomLeftRadius: "0.5rem",
              borderBottomRightRadius: "0.5rem",
            }}
          />
        </div>
      </div>

      {/* Message */}
      <AnimatePresence>
        {open && content.message && (
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
            className="mt-8 text-center text-xl font-semibold"
            style={{
              fontFamily: theme.typography?.titleFont || "serif",
              color: theme.palette?.text,
            }}
          >
            {content.message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
