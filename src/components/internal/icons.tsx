import React from 'react';

/** Small line icons the components draw themselves, in the text colour. */
const Line = ({ d, size = 20, width = 2 }: { d: string; size?: number; width?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronLeft = ({ size }: { size?: number }) => <Line size={size} d="M12.5 4.5 7 10l5.5 5.5" />;
export const ChevronRight = ({ size }: { size?: number }) => <Line size={size} d="M7.5 4.5 13 10l-5.5 5.5" />;
export const ChevronUpDown = ({ size }: { size?: number }) => <Line size={size} width={1.8} d="M6.5 7.8 10 4.3l3.5 3.5M6.5 12.2l3.5 3.5 3.5-3.5" />;
