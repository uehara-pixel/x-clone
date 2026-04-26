import { useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, type Post } from './lib/supabase'

export function Timeline({ session }: { session: Session }) {
  const [posts, setPosts] = useState<Post[]>([])
  const [content, setContent] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void loadPosts()
    const channel = supabase
      .channel('posts')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'posts' },
        () => void loadPosts(),
      )
      .subscribe()
    return () => {
      void supabase.removeChannel(channel)
    }
  }, [])

  async function loadPosts() {
    const { data, error } = await supabase
      .from('posts')
      .select('id, user_id, content, created_at, user_email')
      .order('created_at', { ascending: false })
      .limit(100)
    if (error) {
      setError(error.message)
      return
    }
    setPosts(data ?? [])
  }

  async function handlePost(e: FormEvent) {
    e.preventDefault()
    const text = content.trim()
    if (!text) return
    setPosting(true)
    setError(null)
    const { error } = await supabase.from('posts').insert({
      content: text,
      user_id: session.user.id,
      user_email: session.user.email ?? null,
    })
    setPosting(false)
    if (error) {
      setError(error.message)
      return
    }
    setContent('')
    void loadPosts()
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  return (
    <div className="timeline">
      <header>
        <span>{session.user.email}</span>
        <button onClick={signOut}>ログアウト</button>
      </header>
      <form onSubmit={handlePost} className="composer">
        <textarea
          placeholder="いまどうしてる？"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={280}
          rows={3}
        />
        <div className="composer-row">
          <span className="count">{content.length}/280</span>
          <button type="submit" disabled={posting || !content.trim()}>
            投稿
          </button>
        </div>
      </form>
      {error && <p className="message">{error}</p>}
      <ul className="posts">
        {posts.map((p) => (
          <li key={p.id}>
            <div className="post-meta">
              <strong>{p.user_email ?? '匿名'}</strong>
              <time>{new Date(p.created_at).toLocaleString('ja-JP')}</time>
            </div>
            <p>{p.content}</p>
          </li>
        ))}
        {posts.length === 0 && <li className="empty">まだ投稿がありません。</li>}
      </ul>
    </div>
  )
}
