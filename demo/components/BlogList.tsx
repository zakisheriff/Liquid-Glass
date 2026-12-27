import Link from 'next/link';

export interface BlogCardItem {
  title: string;
  slug: string;
  date: string;
  readingTime: string;
}

export function BlogList({ posts }: { posts: BlogCardItem[] }) {
  return (
    <div className="blog__grid">
      {posts.map((post) => (
        <Link key={post.slug} href={`/blog/${post.slug}`} className="blog__card">
          <h2>{post.title}</h2>
          <div className="blog__card-footer">
            {post.readingTime} · {post.date}
          </div>
        </Link>
      ))}
    </div>
  );
}
