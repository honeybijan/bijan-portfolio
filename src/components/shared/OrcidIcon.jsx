import React from "react";

// ORCID "iD" mark drawn in the same outline style as the lucide icons,
// so it picks up the surrounding text color and hover states.
export default function OrcidIcon({ className = "", ...props }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M8 10.5V17" />
      <path d="M8 7.25v.01" />
      <path d="M11.5 7.5V17h2.25a4.75 4.75 0 0 0 0-9.5z" />
    </svg>
  );
}
