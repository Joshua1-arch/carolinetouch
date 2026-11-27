import React from 'react';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

/** Dedicated vector emblem for Caroline Touch. */
export function BrandLogo({ size = 48, className }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      width={size}
      height={size}
      fill="none"
      aria-label="Caroline Touch logo"
      className={className}
    >
      <defs>
        <linearGradient id="ct-logo-bg" x1="64" y1="32" x2="448" y2="480" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#537553" />
          <stop offset="55%" stopColor="#394f39" />
          <stop offset="100%" stopColor="#243124" />
        </linearGradient>
        <linearGradient id="ct-logo-gold" x1="176" y1="370" x2="336" y2="416" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#efe3ca" />
          <stop offset="100%" stopColor="#d7c299" />
        </linearGradient>
      </defs>

      <rect x="16" y="16" width="480" height="480" rx="116" fill="url(#ct-logo-bg)" />
      <rect x="34" y="34" width="444" height="444" rx="98" stroke="#c5d6c5" strokeOpacity="0.28" strokeWidth="4" />

      <path
        d="M256 96C296 154 296 222 256 268C216 222 216 154 256 96Z"
        fill="#f4f7f4"
      />
      <path
        d="M242 266C184 254 140 208 132 148C190 160 230 204 242 266Z"
        fill="#e3ebe3"
      />
      <path
        d="M270 266C328 254 372 208 380 148C322 160 282 204 270 266Z"
        fill="#e3ebe3"
      />

      <path
        d="M120 282C164 334 214 352 256 352C298 352 348 334 392 282"
        stroke="#f4f7f4"
        strokeWidth="24"
        strokeLinecap="round"
      />
      <path
        d="M178 380C208 404 234 414 256 414C278 414 304 404 334 380"
        stroke="url(#ct-logo-gold)"
        strokeWidth="14"
        strokeLinecap="round"
      />
    </svg>
  );
}

