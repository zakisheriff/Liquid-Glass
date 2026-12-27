import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllPosts } from '@/lib/blog';
import { DocsNav } from '@/components/DocsNav';
import { ThemeProvider } from '@/components/theme';
import { BlogList } from '@/components/BlogList';
import { NPM_URL, REPOSITORY, SITE_URL } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Blogs',
  description:
    'How @zakisheriff/liquid-glass works: refraction, spring physics, WebGL2 rendering, and every iOS 26 component, explained from the code.',
  alternates: { canonical: '/blog' },
};

export default function BlogIndexPage() {
  const posts = getAllPosts();
  const cards = posts.map(({ title, slug, date, readingTime }) => ({ title, slug, date, readingTime }));

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Liquid Glass Blogs',
    url: `${SITE_URL}/blog`,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    numberOfItems: posts.length,
  };

  return (
    <ThemeProvider>
      <main className="blog">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
        <DocsNav repository={REPOSITORY} npm={NPM_URL} />
        <header className="blog__header">
          <h1>Blogs</h1>
        </header>

        <BlogList posts={cards} />

        <footer style={{ marginTop: 64, color: 'var(--muted)', fontSize: 14 }}>
          <Link href="/">Live demo</Link> · <Link href="/docs">Documentation</Link> ·{' '}
          <a href={REPOSITORY} target="_blank" rel="noreferrer">
            GitHub
          </a>
        </footer>
      </main>
    </ThemeProvider>
  );
}
