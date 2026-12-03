import type React from "react";

/** Skelfen mark — angular S / playhead silhouette. */
export const LogoIcon = (props: React.ComponentProps<"svg">) => (
  <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect width="64" height="64" rx="14" fill="#0B0F12" />
    <path
      d="M40.5 14H26c-5.5 0-10 3.8-10 9.2 0 4.6 3.2 7.6 9.2 9.2l10.6 2.8c3.4.9 5.2 2.4 5.2 5.2 0 3.4-2.8 5.6-7.2 5.6H20.5"
      stroke="#5EC8D8"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M23.5 50H38c5.5 0 10-3.8 10-9.2 0-4.6-3.2-7.6-9.2-9.2L28.2 28.8C24.8 27.9 23 26.4 23 23.6c0-3.4 2.8-5.6 7.2-5.6H43.5"
      stroke="#E8EEF2"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity="0.9"
    />
  </svg>
);
