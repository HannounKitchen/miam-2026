"use client";

import { useRouter } from "next/navigation";

/** « Une recette au hasard » : navigue vers un slug tiré au sort (fourni par le serveur). */
export default function RandomButton({
  slugs,
  label,
}: {
  slugs: string[];
  label: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="wbtn ghost"
      onClick={() => {
        if (!slugs.length) return;
        const slug = slugs[Math.floor(Math.random() * slugs.length)];
        router.push(`/recettes/${slug}`);
      }}
    >
      {label}
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 3h5v5" />
        <path d="M4 20 21 3" />
        <path d="M21 16v5h-5" />
        <path d="M15 15l6 6" />
        <path d="M4 4l5 5" />
      </svg>
    </button>
  );
}
