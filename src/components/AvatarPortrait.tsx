import React from 'react';
import { EmergencyContact } from '../types/care';

interface AvatarPortraitProps {
  variant: EmergencyContact['avatarVariant'];
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const PALETTES: Record<
  EmergencyContact['avatarVariant'],
  { bg: string; shirt: string; hair: string; skin: string; accent: string }
> = {
  daughter: {
    bg: 'bg-sky-100 dark:bg-sky-950',
    shirt: '#0369A1',
    hair: '#5C3A21',
    skin: '#F3C6A5',
    accent: '#E0F2FE',
  },
  son: {
    bg: 'bg-emerald-100 dark:bg-emerald-950',
    shirt: '#047857',
    hair: '#3B2818',
    skin: '#E8B896',
    accent: '#D1FAE5',
  },
  doctor: {
    bg: 'bg-indigo-100 dark:bg-indigo-950',
    shirt: '#FFFFFF',
    hair: '#1E293B',
    skin: '#D69E76',
    accent: '#4F46E5',
  },
  caregiver: {
    bg: 'bg-amber-100 dark:bg-amber-950',
    shirt: '#B45309',
    hair: '#2D1E16',
    skin: '#DDA882',
    accent: '#FEF3C7',
  },
};

const SIZE_CLASSES: Record<NonNullable<AvatarPortraitProps['size']>, string> = {
  sm: 'w-12 h-12',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-36 h-36 md:w-44 md:h-44',
};

export const AvatarPortrait: React.FC<AvatarPortraitProps> = ({
  variant,
  name,
  size = 'md',
}) => {
  const palette = PALETTES[variant];

  return (
    <div
      className={`${SIZE_CLASSES[size]} ${palette.bg} rounded-2xl overflow-hidden shrink-0 flex items-end justify-center border border-slate-200 dark:border-slate-700`}
      role="img"
      aria-label={`Portrait of ${name}`}
    >
      <svg
        viewBox="0 0 120 120"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Shoulders & Shirt */}
        <path
          d="M16 120 C18 90, 38 82, 60 82 C82 82, 102 90, 104 120 Z"
          fill={palette.shirt}
        />
        {variant === 'doctor' && (
          <>
            <path d="M44 82 L60 108 L76 82" fill="#E2E8F0" />
            <path
              d="M42 84 C42 98, 46 108, 60 108 C74 108, 78 98, 78 84"
              fill="none"
              stroke={palette.accent}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </>
        )}
        {/* Neck */}
        <rect x="51" y="66" width="18" height="20" rx="8" fill={palette.skin} />
        {/* Hair Back */}
        {variant === 'daughter' || variant === 'caregiver' ? (
          <ellipse cx="60" cy="48" rx="28" ry="30" fill={palette.hair} />
        ) : null}
        {/* Face */}
        <ellipse cx="60" cy="48" rx="22" ry="25" fill={palette.skin} />
        {/* Hair Top */}
        <path
          d="M38 45 C38 25, 82 25, 82 45 C75 34, 45 34, 38 45 Z"
          fill={palette.hair}
        />
        {/* Eyes */}
        <circle cx="51" cy="48" r="2.6" fill="#1E293B" />
        <circle cx="69" cy="48" r="2.6" fill="#1E293B" />
        {/* Warm Smile */}
        <path
          d="M52 58 Q60 65 68 58"
          fill="none"
          stroke="#7C2D12"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};
