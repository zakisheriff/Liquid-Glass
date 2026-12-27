import type { CSSProperties } from 'react';

/** The landscapes the previews can move between. */
export const SCENES = ['var(--scene-lake)', 'var(--scene-coast)', 'var(--scene-desert)', 'var(--scene-dusk)'];
export const SCENE_NAMES = ['Peak', 'Bay', 'Mesa', 'Dusk'];

/** A preview's backdrop. The one leaving stays underneath while the next fades in. */
export function Scene({ index }: { index: number }) {
  return (
    <div className="scene" aria-hidden="true">
      {SCENES.map((scene, i) => <span key={scene} style={{ background: `${scene} center / cover` } as CSSProperties} data-shown={i === index ? '' : undefined} />)}
    </div>
  );
}

type Props = { size?: number };
const line = (size: number) => ({
  width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.9,
  strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
}) as const;

export const Back = ({ size = 22 }: Props) => <svg {...line(size)} strokeWidth={2.6}><path d="M14.800 4.200 7.200 12l7.600 7.800" /></svg>;
export const Tick = ({ size = 22 }: Props) => <svg {...line(size)} strokeWidth={2.6}><path d="m4.800 12.800 5 5.400L19.400 6" /></svg>;
export const Info = ({ size = 24 }: Props) => <svg {...line(size)}><circle cx="12" cy="12" r="8.800" /><path d="M12 11.200v5M12 7.700v.01" /></svg>;
export const Trash = ({ size = 24 }: Props) => <svg {...line(size)}><path d="M4.500 6.500h15M9.300 6.300V5a1.600 1.600 0 0 1 1.600-1.600h2.200A1.600 1.600 0 0 1 14.700 5v1.300M6.200 6.500l.8 11.700a2.400 2.400 0 0 0 2.400 2.200h5.200a2.400 2.400 0 0 0 2.400-2.200l.8-11.700M10 10.500v5.700M14 10.500v5.700" /></svg>;
export const Shuffle = ({ size = 24 }: Props) => <svg {...line(size)}><path d="M3.500 7.200h2.700c1.500 0 2.900.8 3.700 2l3.400 5.600c.8 1.200 2.200 2 3.700 2h3M3.500 16.800h2.700c1.500 0 2.900-.8 3.700-2l3.400-5.600c.8-1.200 2.200-2 3.700-2h3M17.800 4.400l2.700 2.800-2.700 2.800M17.800 14l2.700 2.800-2.700 2.800" /></svg>;
export const BookmarkLine = ({ size = 24, solid }: Props & { solid?: boolean }) => <svg {...line(size)} fill={solid ? 'currentColor' : 'none'}><path d="M6 6.200a2.700 2.700 0 0 1 2.700-2.700h6.600A2.700 2.700 0 0 1 18 6.200v13.300c0 .7-.8 1.100-1.400.7L12 17l-4.600 3.200c-.6.4-1.400 0-1.400-.7Z" /></svg>;
export const Pause = ({ size = 20 }: Props) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5" y="3.500" width="5" height="17" rx="1.700" /><rect x="14" y="3.500" width="5" height="17" rx="1.700" /></svg>;
export const Pencil = ({ size = 24 }: Props) => <svg {...line(size)}><path d="m4.300 19.700 1.100-4.600L15.900 4.600a1.900 1.900 0 0 1 2.700 0l.8.800a1.900 1.900 0 0 1 0 2.700L8.900 18.600ZM13.700 6.800l3.500 3.500" /></svg>;
export const Stack = ({ size = 24 }: Props) => <svg {...line(size)}><rect x="8.300" y="8.300" width="12" height="12" rx="3" /><path d="M15.700 8.300V6.700a3 3 0 0 0-3-3h-6a3 3 0 0 0-3 3v6a3 3 0 0 0 3 3h1.600M14.300 11.600v5.400M11.600 14.300H17" /></svg>;
