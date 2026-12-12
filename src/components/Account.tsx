import { useState, useEffect } from 'react'
import type { FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import Avatar from './Avatar'

type AccountProps = {
  user: User
}

export default function Account({ user }: AccountProps) {
  const [loading, setLoading] = useState(true)
  const [username, setUsername] = useState<string | null>(null)
  const [website, setWebsite] = useState<string | null>(null)
  const [avatar_url, setAvatarUrl] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let ignore = false
    async function getProfile() {
      setLoading(true)

      const { data, error } = await supabase
        .from('profiles')
        .select(`username, website, avatar_url`)
        .eq('id', user.id)
        .maybeSingle()

      if (!ignore) {
        if (error) {
          console.warn(error)
          setMessage(`Could not load profile: ${error.message}`)
        } else {
          setUsername(data?.username ?? null)
          setWebsite(data?.website ?? null)
          setAvatarUrl(data?.avatar_url ?? null)
        }
        setLoading(false)
      }
    }

    getProfile()

    return () => {
      ignore = true
    }
  }, [user.id])

  async function updateProfile(event?: FormEvent<HTMLFormElement>, avatarUrl?: string | null) {
    if (event) {
      event.preventDefault()
    }

    setLoading(true)
    setMessage('')

    const updates = {
      id: user.id,
      username,
      website,
      avatar_url: avatarUrl ?? avatar_url,
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabase.from('profiles').upsert(updates)

    if (error) {
      setMessage(error.message)
    } else {
      setAvatarUrl(avatarUrl ?? avatar_url)
      setMessage('Profile updated')
    }
    setLoading(false)
  }

  return (
    <form onSubmit={updateProfile} className="form-widget">
      <Avatar
        url={avatar_url}
        size={150}
        onUpload={(url) => updateProfile(undefined, url)}
      />
      <div>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={user.email ?? ''} disabled />
      </div>
      <div>
        <label htmlFor="username">Name</label>
        <input
          id="username"
          name="username"
          type="text"
          required
          value={username || ''}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="url"
          value={website || ''}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      {message && <p role="alert">{message}</p>}

      <div>
        <button className="button block primary" type="submit" disabled={loading}>
          {loading ? 'Loading ...' : 'Update'}
        </button>
      </div>

      <div>
        <button className="button block" type="button" onClick={() => supabase.auth.signOut()}>
          Sign Out
        </button>
      </div>
    </form>
  )
}