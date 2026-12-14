import React from 'react';

interface EloyLogoProps {
  className?: string;
  size?: number;
}

export const EloyLogo: React.FC<EloyLogoProps> = ({className = '', size = 44}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 512 512"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="eloy-logo-bg" x1="0" y1="0" x2="512" y2="512" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#0F294A" />
        <stop offset="100%" stopColor="#1769AA" />
      </linearGradient>
    </defs>
    <rect width="512" height="512" rx="112" fill="url(#eloy-logo-bg)" />
    <rect
      x="28"
      y="28"
      width="456"
      height="456"
      rx="92"
      stroke="#FFFFFF"
      strokeOpacity="0.16"
      strokeWidth="4"
    />
    <path
      d="M124 196C124 182.745 134.745 172 148 172H214C234.987 172 252 189.013 252 210V348C252 334.745 241.255 324 228 324H148C134.745 324 124 313.255 124 300V196Z"
      fill="#FFFFFF"
    />
    <path
      d="M388 196C388 182.745 377.255 172 364 172H298C277.013 172 260 189.013 260 210V348C260 334.745 270.745 324 284 324H364C377.255 324 388 313.255 388 300V196Z"
      fill="#EAF3FC"
    />
    <path
      d="M154 214H220M154 246H220M154 278H202"
      stroke="#1769AA"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d="M292 214H358M292 246H358M310 278H358"
      stroke="#1769AA"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <path
      d="M168 138C212 98 300 98 344 138"
      stroke="#7CC0FF"
      strokeWidth="12"
      strokeLinecap="round"
    />
    <circle cx="164" cy="142" r="16" fill="#FFFFFF" stroke="#1769AA" strokeWidth="6" />
    <circle cx="256" cy="108" r="20" fill="#7CC0FF" stroke="#0F294A" strokeWidth="6" />
    <circle cx="348" cy="142" r="16" fill="#FFFFFF" stroke="#1769AA" strokeWidth="6" />
    <path d="M172 370H340" stroke="#7CC0FF" strokeWidth="12" strokeLinecap="round" />
  </svg>
);

export const AVATAR_OPTIONS = [
  {id: 'avatar-1', label: 'Estudante Azul Marinho', bg: '#0F294A', accent: '#7CC0FF', shirt: '#1769AA'},
  {id: 'avatar-2', label: 'Estudante Azul Claro', bg: '#1769AA', accent: '#EAF3FC', shirt: '#0F294A'},
  {id: 'avatar-3', label: 'Estudante Clássico', bg: '#1E3A5F', accent: '#CBE4FA', shirt: '#2979B8'},
  {id: 'avatar-4', label: 'Estudante Acadêmico', bg: '#133B6E', accent: '#D8ECFF', shirt: '#0F294A'},
];

interface StudentAvatarProps {
  avatarId?: string;
  name?: string;
  size?: number;
  className?: string;
}

export const StudentAvatar: React.FC<StudentAvatarProps> = ({
  avatarId = 'avatar-1',
  name = 'Estudante',
  size = 56,
  className = '',
}) => {
  const preset = AVATAR_OPTIONS.find((item) => item.id === avatarId) ?? AVATAR_OPTIONS[0];
  const isVariant2 = avatarId === 'avatar-2' || avatarId === 'avatar-4';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Avatar ilustrativo de ${name}`}
    >
      <rect width="96" height="96" rx="24" fill={preset.bg} />
      <circle cx="48" cy="48" r="42" fill={preset.accent} fillOpacity="0.12" />
      {/* Shoulders */}
      <path
        d="M20 88C20 71.4315 32.536 58 48 58C63.464 58 76 71.4315 76 88V96H20V88Z"
        fill={preset.shirt}
      />
      <path
        d="M39 59L48 68L57 59"
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Head */}
      <circle cx="48" cy="39" r="15" fill="#F6D5B8" />
      {/* Hair */}
      {isVariant2 ? (
        <path
          d="M31 38C31 27 38.5 21 48 21C57.5 21 65 27 65 38V50C65 50 61 42 59 35C54 36 42 36 37 35C35 42 31 50 31 50V38Z"
          fill="#1F2A3C"
        />
      ) : (
        <path
          d="M32 37C32 27.5 39 21 48.5 21C58 21 64 27.5 64 36.5C61 32 56 30 48 30C40 30 35 32 32 37Z"
          fill="#1F2A3C"
        />
      )}
      {/* Eyes */}
      <circle cx="43" cy="39" r="1.7" fill="#0F294A" />
      <circle cx="53" cy="39" r="1.7" fill="#0F294A" />
      {/* Gentle smile */}
      <path
        d="M44 45C45.5 46.8 50.5 46.8 52 45"
        stroke="#8C543E"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
};
