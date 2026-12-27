import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAdjacentPosts, getAllPosts, getPostBySlug } from '@/lib/blog';
import { DocsNav } from '@/components/DocsNav';
import { ThemeProvider } from '@/components/theme';
import { MarkdownBody } from '@/components/MarkdownBody';
import { NPM_URL, REPOSITORY, SITE_URL } from '@/lib/site';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Article not found' };
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      title: post.title,
      description: post.summary,
      url: `/blog/${post.slug}`,
      type: 'article',
      authors: [post.author],
      publishedTime: post.date,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { prev, next } = getAdjacentPosts(post.slug);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary,
        datePublished: post.date,
        url: `${SITE_URL}/blog/${post.slug}`,
        author: { '@type': 'Person', name: post.author },
        isPartOf: { '@id': `${SITE_URL}/#website` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Liquid Glass', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${SITE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: `${SITE_URL}/blog/${post.slug}` },
        ],
      },
    ],
  };

  return (
    <ThemeProvider>
      <main className="blog-article">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
        <DocsNav repository={REPOSITORY} npm={NPM_URL} />

        <nav className="blog-article__crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link href="/blog">Blogs</Link>
          <span aria-hidden="true">/</span>
          <span>#{String(post.order).padStart(2, '0')}</span>
        </nav>

        <header className="blog-article__header">
          <h1>{post.title}</h1>
          <div className="blog-article__meta">
            <span>{post.track}</span>
            <span>·</span>
            <span>{post.readingTime}</span>
            <span>·</span>
            <span>{post.date}</span>
            <span>·</span>
            <span>{post.author}</span>
          </div>
          <p className="blog-article__summary">{post.summary}</p>
        </header>

        <article className="blog-article__body">
          <MarkdownBody content={post.content} />
        </article>

        {post.tags.length > 0 && (
          <div className="blog-article__tags" aria-label="Tags">
            {post.tags.map((tag) => (
              <span key={tag} className="blog-article__tag">
                #{tag}
              </span>
            ))}
          </div>
        )}

        <nav className="blog-article__pager" aria-label="Adjacent articles">
          {prev ? (
            <Link href={`/blog/${prev.slug}`}>
              <span>← Previous (#{String(prev.order).padStart(2, '0')})</span>
              <strong>{prev.title}</strong>
            </Link>
          ) : (
            <div />
          )}
          {next && (
            <Link href={`/blog/${next.slug}`}>
              <span>Next (#{String(next.order).padStart(2, '0')}) →</span>
              <strong>{next.title}</strong>
            </Link>
          )}
        </nav>
      </main>
    </ThemeProvider>
  );
}
