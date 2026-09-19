"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Pencil, Trash2, Plus, Eye, EyeOff, Star } from "lucide-react"
import {
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  togglePublished,
  createBlogCategory,
  deleteBlogCategory,
  createBlogTag,
  deleteBlogTag,
} from "./actions"

type BlogPost = {
  id: string
  slug: string
  title: string
  excerpt: string | null
  content: string | null
  cover_image: string | null
  author_name: string
  category_id: string | null
  published: boolean
  featured: boolean
  read_time: number
  views: number
  meta_title: string | null
  meta_description: string | null
  published_at: string | null
  created_at: string
  category?: { id: string; name: string; slug: string } | null
}

type BlogCategory = {
  id: string
  name: string
  slug: string
  description: string | null
  sort_order: number
}

type BlogTag = {
  id: string
  name: string
  slug: string
}

interface BlogManagerProps {
  initialPosts: BlogPost[]
  initialCategories: BlogCategory[]
  initialTags: BlogTag[]
}

export function BlogManager({ initialPosts, initialCategories, initialTags }: BlogManagerProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [posts] = useState(initialPosts)
  const [categories] = useState(initialCategories)
  const [tags] = useState(initialTags)
  const [tab, setTab] = useState<"posts" | "categories" | "tags">("posts")
  const [editing, setEditing] = useState<BlogPost | null>(null)
  const [creating, setCreating] = useState(false)
  const [creatingCategory, setCreatingCategory] = useState(false)
  const [creatingTag, setCreatingTag] = useState(false)

  async function handleDeletePost(id: string) {
    if (!confirm("Delete this post?")) return
    startTransition(async () => {
      await deleteBlogPost(id)
      router.refresh()
    })
  }

  async function handleTogglePublished(id: string, published: boolean) {
    startTransition(async () => {
      await togglePublished(id, !published)
      router.refresh()
    })
  }

  async function handleDeleteCategory(id: string) {
    if (!confirm("Delete this category?")) return
    startTransition(async () => {
      await deleteBlogCategory(id)
      router.refresh()
    })
  }

  async function handleDeleteTag(id: string) {
    if (!confirm("Delete this tag?")) return
    startTransition(async () => {
      await deleteBlogTag(id)
      router.refresh()
    })
  }

  return (
    <div className="admin-blog">
      <div className="admin-blog__tabs">
        <button
          className={`admin-blog__tab ${tab === "posts" ? "admin-blog__tab--active" : ""}`}
          onClick={() => setTab("posts")}
        >
          Posts ({posts.length})
        </button>
        <button
          className={`admin-blog__tab ${tab === "categories" ? "admin-blog__tab--active" : ""}`}
          onClick={() => setTab("categories")}
        >
          Categories ({categories.length})
        </button>
        <button
          className={`admin-blog__tab ${tab === "tags" ? "admin-blog__tab--active" : ""}`}
          onClick={() => setTab("tags")}
        >
          Tags ({tags.length})
        </button>
      </div>

      {tab === "posts" && (
        <div className="admin-blog__posts">
          <div className="admin-blog__header">
            <Button
              onClick={() => {
                setEditing(null)
                setCreating(true)
              }}
              disabled={creating}
            >
              <Plus className="w-4 h-4 mr-2" /> New Post
            </Button>
          </div>

          {creating && (
            <Card className="mb-4">
              <CardContent className="pt-4">
                <PostForm
                  mode="create"
                  categories={categories}
                  onClose={() => {
                    setCreating(false)
                    router.refresh()
                  }}
                />
              </CardContent>
            </Card>
          )}

          {editing && (
            <Card className="mb-4">
              <CardContent className="pt-4">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold">Editando publicação</p>
                    <p className="text-sm text-muted-foreground">Atualize o conteúdo e salve as alterações.</p>
                  </div>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(null)}>
                    Cancelar edição
                  </Button>
                </div>
                <PostForm
                  mode="edit"
                  initial={editing}
                  categories={categories}
                  onClose={() => {
                    setEditing(null)
                    router.refresh()
                  }}
                />
              </CardContent>
            </Card>
          )}

          <div className="admin-blog__list">
            {posts.map((post) => (
              <div key={post.id} className="admin-blog__item">
                <div className="admin-blog__item-content">
                  <div className="admin-blog__item-header">
                    <h3 className="admin-blog__item-title">{post.title}</h3>
                    <div className="admin-blog__item-badges">
                      {post.featured && (
                        <span className="admin-blog__badge admin-blog__badge--featured">
                          <Star className="w-3 h-3" /> Featured
                        </span>
                      )}
                      <span className={`admin-blog__badge ${post.published ? "admin-blog__badge--published" : "admin-blog__badge--draft"}`}>
                        {post.published ? "Published" : "Draft"}
                      </span>
                    </div>
                  </div>
                  <p className="admin-blog__item-meta">
                    {post.category?.name || "No category"} • {post.views} views • /{post.slug}
                  </p>
                </div>
                <div className="admin-blog__item-actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleTogglePublished(post.id, post.published)}
                    disabled={isPending}
                  >
                    {post.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setCreating(false)
                      setEditing(post)
                    }}
                    disabled={isPending}
                    title={`Editar ${post.title}`}
                  >
                    <Pencil className="w-4 h-4 mr-2" />
                    Editar
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeletePost(post.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "categories" && (
        <div className="admin-blog__categories">
          <div className="admin-blog__header">
            <Button onClick={() => setCreatingCategory(true)} disabled={creatingCategory}>
              <Plus className="w-4 h-4 mr-2" /> New Category
            </Button>
          </div>

          {creatingCategory && (
            <Card className="mb-4">
              <CardContent className="pt-4">
                <CategoryForm
                  onClose={() => {
                    setCreatingCategory(false)
                    router.refresh()
                  }}
                />
              </CardContent>
            </Card>
          )}

          <div className="admin-blog__list">
            {categories.map((cat) => (
              <div key={cat.id} className="admin-blog__item">
                <div className="admin-blog__item-content">
                  <h3 className="admin-blog__item-title">{cat.name}</h3>
                  <p className="admin-blog__item-meta">/{cat.slug} • Order: {cat.sort_order}</p>
                </div>
                <div className="admin-blog__item-actions">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteCategory(cat.id)}
                    disabled={isPending}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "tags" && (
        <div className="admin-blog__tags">
          <div className="admin-blog__header">
            <Button onClick={() => setCreatingTag(true)} disabled={creatingTag}>
              <Plus className="w-4 h-4 mr-2" /> New Tag
            </Button>
          </div>

          {creatingTag && (
            <Card className="mb-4">
              <CardContent className="pt-4">
                <TagForm
                  onClose={() => {
                    setCreatingTag(false)
                    router.refresh()
                  }}
                />
              </CardContent>
            </Card>
          )}

          <div className="admin-blog__tags-grid">
            {tags.map((tag) => (
              <div key={tag.id} className="admin-blog__tag-item">
                <span>#{tag.name}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteTag(tag.id)}
                  disabled={isPending}
                >
                  <Trash2 className="w-3 h-3 text-red-500" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function PostForm({
  mode,
  initial,
  categories,
  onClose,
}: {
  mode: "create" | "edit"
  initial?: BlogPost
  categories: BlogCategory[]
  onClose: () => void
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setError(null)
    startTransition(async () => {
      try {
        if (mode === "create") {
          await createBlogPost(formData)
        } else if (initial) {
          await updateBlogPost(initial.id, formData)
        }
        onClose()
      } catch (submissionError) {
        setError(submissionError instanceof Error ? submissionError.message : "Não foi possível salvar a publicação.")
      }
    })
  }

  return (
    <form action={handleSubmit} className="admin-blog__form">
      {error && (
        <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}
      <div className="admin-blog__form-grid">
        <div className="admin-blog__form-field">
          <Label htmlFor="title">Title *</Label>
          <Input id="title" name="title" defaultValue={initial?.title ?? ""} required />
        </div>
        <div className="admin-blog__form-field">
          <Label htmlFor="slug">Slug</Label>
          <Input
            id="slug"
            name="slug"
            defaultValue={initial?.slug ?? ""}
            placeholder="exemplo-de-artigo-seo"
            pattern="[a-z0-9-]+"
            title="Use apenas letras minúsculas, números e hífens"
          />
          <p className="text-xs text-muted-foreground">URL amigável, sem acentos ou espaços.</p>
        </div>
      </div>

      <div className="admin-blog__form-field">
          <Label htmlFor="excerpt">Excerpt</Label>
          <Textarea
            id="excerpt"
            name="excerpt"
            rows={3}
            maxLength={180}
            defaultValue={initial?.excerpt ?? ""}
            placeholder="Resumo da publicação para listagens e compartilhamentos"
          />
          <p className="text-xs text-muted-foreground">Use um resumo único de até 180 caracteres.</p>
      </div>

      <div className="admin-blog__form-field">
        <Label htmlFor="content">Content (HTML)</Label>
        <Textarea id="content" name="content" rows={10} defaultValue={initial?.content ?? ""} />
      </div>

      <div className="admin-blog__form-grid">
        <div className="admin-blog__form-field">
          <Label htmlFor="cover_image">Cover Image URL</Label>
          <Input id="cover_image" name="cover_image" defaultValue={initial?.cover_image ?? ""} />
        </div>
        <div className="admin-blog__form-field">
          <Label htmlFor="category_id">Category</Label>
          <select id="category_id" name="category_id" className="input" defaultValue={initial?.category_id ?? ""}>
            <option value="">No category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="admin-blog__form-grid">
        <div className="admin-blog__form-field">
          <Label htmlFor="author_name">Author</Label>
          <Input id="author_name" name="author_name" defaultValue={initial?.author_name ?? "Verif Tools Team"} />
        </div>
        <div className="admin-blog__form-field">
          <Label htmlFor="read_time">Read Time (min)</Label>
          <Input id="read_time" name="read_time" type="number" defaultValue={initial?.read_time ?? 5} />
        </div>
      </div>

      <div className="admin-blog__form-field">
        <div className="mb-2">
          <h3 className="font-semibold">SEO</h3>
          <p className="text-sm text-muted-foreground">Otimize o título, a descrição e o endereço da publicação para mecanismos de busca.</p>
        </div>
        <div className="admin-blog__form-grid">
          <div className="admin-blog__form-field">
            <Label htmlFor="meta_title">Meta Title</Label>
            <Input
              id="meta_title"
              name="meta_title"
              defaultValue={initial?.meta_title ?? ""}
              maxLength={60}
              placeholder="Título com até 60 caracteres"
            />
            <p className="text-xs text-muted-foreground">Recomendado: 50–60 caracteres.</p>
          </div>
          <div className="admin-blog__form-field">
            <Label htmlFor="meta_description">Meta Description</Label>
            <Textarea
              id="meta_description"
              name="meta_description"
              defaultValue={initial?.meta_description ?? ""}
              maxLength={160}
              rows={3}
              placeholder="Resumo claro para aparecer nos resultados de busca"
            />
            <p className="text-xs text-muted-foreground">Recomendado: 140–160 caracteres.</p>
          </div>
        </div>
      </div>

      <div className="admin-blog__form-checks">
        <label className="admin-blog__checkbox">
          <input type="checkbox" name="published" defaultChecked={initial?.published ?? false} />
          <span>Published</span>
        </label>
        <label className="admin-blog__checkbox">
          <input type="checkbox" name="featured" defaultChecked={initial?.featured ?? false} />
          <span>Featured</span>
        </label>
      </div>

      <div className="admin-blog__form-actions">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : mode === "create" ? "Create Post" : "Update Post"}
        </Button>
      </div>
    </form>
  )
}

function CategoryForm({ onClose }: { onClose: () => void }) {
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await createBlogCategory(formData)
      onClose()
    })
  }

  return (
    <form action={handleSubmit} className="admin-blog__form">
      <div className="admin-blog__form-grid">
        <div className="admin-blog__form-field">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" name="name" required />
        </div>
        <div className="admin-blog__form-field">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" placeholder="auto-generated" />
        </div>
      </div>
      <div className="admin-blog__form-field">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={2} />
      </div>
      <div className="admin-blog__form-field">
        <Label htmlFor="sort_order">Sort Order</Label>
        <Input id="sort_order" name="sort_order" type="number" defaultValue={0} />
      </div>
      <div className="admin-blog__form-actions">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating..." : "Create Category"}
        </Button>
      </div>
    </form>
  )
}

function TagForm({ onClose }: { onClose: () => void }) {
  const [isPending, startTransition] = useTransition()

  async function handleSubmit(formData: FormData) {
    startTransition(async () => {
      await createBlogTag(formData)
      onClose()
    })
  }

  return (
    <form action={handleSubmit} className="admin-blog__form">
      <div className="admin-blog__form-grid">
        <div className="admin-blog__form-field">
          <Label htmlFor="name">Name *</Label>
          <Input id="name" name="name" required />
        </div>
        <div className="admin-blog__form-field">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" placeholder="auto-generated" />
        </div>
      </div>
      <div className="admin-blog__form-actions">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Creating..." : "Create Tag"}
        </Button>
      </div>
    </form>
  )
}
