import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import Account from './components/Account';
import Auth from './components/Auth';
import { supabase } from './lib/supabaseClient';

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      setAuthLoading(false)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <div className="container" style={{ padding: '50px 0 100px 0' }}>
      {authLoading ? <p role="status">Loading...</p> : !user ? <Auth /> : <Account key={user.id} user={user} />}
    </div>
  )
}
export default App
