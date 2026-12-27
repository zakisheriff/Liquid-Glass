import type { Metadata } from 'next';
import './blog.css';

export const metadata: Metadata = {
  title: {
    default: 'Blogs',
    template: '%s | Liquid Glass Blogs',
  },
  description:
    'How the Liquid Glass components for React work: refraction, spring physics, WebGL2 rendering, and iOS 26 behaviour.',
};

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
