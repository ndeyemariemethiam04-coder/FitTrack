import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { registerForPush } from '../lib/notifications';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  // register this device for remote push whenever a user is signed in
  useEffect(() => {
    if (session?.user) registerForPush(session.user.id).catch(console.warn);
  }, [session?.user?.id]);

  const signUp = (email, password, name) =>
    supabase.auth.signUp({ email, password, options: { data: { display_name: name } } });
  const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password });
  const signOut = () => supabase.auth.signOut();

  return (
    <Ctx.Provider value={{ session, user: session?.user, loading, signUp, signIn, signOut }}>
      {children}
    </Ctx.Provider>
  );
}