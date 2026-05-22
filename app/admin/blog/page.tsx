import { BlogManager } from "./blog-manager"
import { getBlogPostsAdmin, getBlogCategoriesAdmin, getBlogTagsAdmin } from "./actions"

export const dynamic = "force-dynamic"

export default async function AdminBlogPage() {
  const [posts, categories, tags] = await Promise.all([
    getBlogPostsAdmin(),
    getBlogCategoriesAdmin(),
    getBlogTagsAdmin(),
  ])

  return (
    <div className="admin-page">
      <div className="admin-page__header">
        <h1 className="admin-page__title">Blog Management</h1>
        <p className="admin-page__subtitle">Create and manage blog posts, categories, and tags</p>
      </div>
      <BlogManager
        initialPosts={posts}
        initialCategories={categories}
        initialTags={tags}
      />
    </div>
  )
}
