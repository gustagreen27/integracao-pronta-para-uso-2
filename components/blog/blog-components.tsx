import Link from "next/link"
import Image from "next/image"
import { BlogPost, formatBlogDate } from "@/lib/blog"

interface BlogCardProps {
  post: BlogPost
  lang?: string
  featured?: boolean
}

export function BlogCard({ post, lang = "en", featured = false }: BlogCardProps) {
  const postUrl = `/${lang}/blog/${post.slug}`

  return (
    <article className={`blog-card ${featured ? "blog-card--featured" : ""}`}>
      <Link href={postUrl} className="blog-card__link">
        {post.cover_image && (
          <div className="blog-card__image">
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              className="blog-card__img"
            />
          </div>
        )}
        <div className="blog-card__content">
          {post.category && (
            <span className="blog-card__category">{post.category.name}</span>
          )}
          <h3 className="blog-card__title">{post.title}</h3>
          {post.excerpt && (
            <p className="blog-card__excerpt">{post.excerpt}</p>
          )}
          <div className="blog-card__meta">
            <span className="blog-card__date">{formatBlogDate(post.published_at)}</span>
            <span className="blog-card__divider">•</span>
            <span className="blog-card__read-time">{post.read_time} min read</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

interface BlogGridProps {
  posts: BlogPost[]
  lang?: string
}

export function BlogGrid({ posts, lang = "en" }: BlogGridProps) {
  if (posts.length === 0) {
    return (
      <div className="blog-empty">
        <p>No posts found.</p>
      </div>
    )
  }

  return (
    <div className="blog-grid">
      {posts.map((post) => (
        <BlogCard key={post.id} post={post} lang={lang} />
      ))}
    </div>
  )
}

interface BlogFeaturedProps {
  post: BlogPost
  lang?: string
}

export function BlogFeatured({ post, lang = "en" }: BlogFeaturedProps) {
  const postUrl = `/${lang}/blog/${post.slug}`

  return (
    <article className="blog-featured">
      <Link href={postUrl} className="blog-featured__link">
        {post.cover_image && (
          <div className="blog-featured__image">
            <Image
              src={post.cover_image}
              alt={post.title}
              fill
              className="blog-featured__img"
            />
          </div>
        )}
        <div className="blog-featured__content">
          <span className="blog-featured__badge">Featured</span>
          {post.category && (
            <span className="blog-featured__category">{post.category.name}</span>
          )}
          <h2 className="blog-featured__title">{post.title}</h2>
          {post.excerpt && (
            <p className="blog-featured__excerpt">{post.excerpt}</p>
          )}
          <div className="blog-featured__meta">
            <span>{formatBlogDate(post.published_at)}</span>
            <span>•</span>
            <span>{post.read_time} min read</span>
          </div>
        </div>
      </Link>
    </article>
  )
}

interface BlogSidebarProps {
  categories: { id: string; name: string; slug: string }[]
  tags: { id: string; name: string; slug: string }[]
  lang?: string
  currentCategory?: string
  currentTag?: string
}

export function BlogSidebar({ categories, tags, lang = "en", currentCategory, currentTag }: BlogSidebarProps) {
  return (
    <aside className="blog-sidebar">
      <div className="blog-sidebar__section">
        <h3 className="blog-sidebar__title">Categories</h3>
        <ul className="blog-sidebar__list">
          <li>
            <Link
              href={`/${lang}/blog`}
              className={`blog-sidebar__link ${!currentCategory ? "blog-sidebar__link--active" : ""}`}
            >
              All Posts
            </Link>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <Link
                href={`/${lang}/blog/category/${cat.slug}`}
                className={`blog-sidebar__link ${currentCategory === cat.slug ? "blog-sidebar__link--active" : ""}`}
              >
                {cat.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="blog-sidebar__section">
        <h3 className="blog-sidebar__title">Tags</h3>
        <div className="blog-sidebar__tags">
          {tags.map((tag) => (
            <Link
              key={tag.id}
              href={`/${lang}/blog/tag/${tag.slug}`}
              className={`blog-sidebar__tag ${currentTag === tag.slug ? "blog-sidebar__tag--active" : ""}`}
            >
              #{tag.name}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  )
}
