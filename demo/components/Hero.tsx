'use client';

import { GlassButton } from '@zakisheriff/liquid-glass';
import { SUPPORT_URL } from '@/lib/site';
import { Docs, GitHub, Heart, Npm } from './icons';
import { CopyPrompt, InstallCommand } from './Install';
import { Sprinkle, useSprinkle } from './Sprinkle';

export function Hero() {
  const sprinkle = useSprinkle();
  return (
    <section className="hero" id="top">
      <div className="hero__copy">
        <h1 className="hero__title" aria-label="Liquid Glass for Website by The Atom" onPointerOver={sprinkle}>
          {/* Only "Liquid Glass" flies into the nav on scroll. */}
          <span id="hero-title" className="hero__title-text">
            <Sprinkle text="Liquid Glass" />
          </span>{' '}
          <Sprinkle text="for Website" />
          <span className="hero__title-by">
            <Sprinkle text="by" />{' '}
            <a href="https://theatom.lk" target="_blank" rel="noreferrer">
              <Sprinkle text="The Atom" />
            </a>
          </span>
        </h1>
        <div className="hero__install">
          <InstallCommand />
          <CopyPrompt />
        </div>
        <div className="hero__ctas">
          <GlassButton variant="tinted" tint="#a371f7" icon={<GitHub size={18} />} href="https://github.com/zakisheriff/Liquid-Glass" target="_blank">
            GitHub
          </GlassButton>
          <GlassButton variant="tinted" tint="#e5484d" icon={<Npm size={16} />} href="https://www.npmjs.com/package/@zakisheriff/liquid-glass" target="_blank">
            npm
          </GlassButton>
          <GlassButton variant="tinted" icon={<Docs size={18} />} href="/docs">
            Documentation
          </GlassButton>
          <GlassButton variant="filled" tint="#ff375f" icon={<Heart size={18} />} aria-label="Support on Buy Me a Coffee" href={SUPPORT_URL} target="_blank">
            Support
          </GlassButton>
        </div>
        <p className="hero__hint">
          Best Experienced in Chrome or Edge on a Laptop or Android, or Safari on iOS 26 and macOS 26. Older iPhones Get a Simpler Lens.
        </p>
      </div>
    </section>
  );
}
