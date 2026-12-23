// Drawn for the prompt field: thin, round-ended strokes, inlined as masks.
const glyph = (body: string, width: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='${width}' stroke-linecap='round' stroke-linejoin='round'>${body}</svg>`,
  )}`;

export const plusSymbol = glyph("<path d='M12 3.9v16.2M3.9 12h16.2'/>", 1.8);
export const micSymbol = glyph(
  "<rect x='7.9' y='2.2' width='8.2' height='13' rx='4.1'/><path d='M4.3 12.6a7.8 7.8 0 0 0 15.4 0M12 18.9v3'/>",
  1.8,
);
export const sendSymbol = glyph("<path d='M12 19.5v-15M5.5 11 12 4.5l6.5 6.5'/>", 2.6);
