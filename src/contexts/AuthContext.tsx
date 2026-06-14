import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
<<<<<<< HEAD
    let retryCount = 0;
    const maxRetries = 3;

    const initializeAuth = async () => {
      try {
        // Set a timeout to prevent infinite loading
        const timeout = setTimeout(() => {
          if (isMounted) {
            console.warn("Auth check timeout - proceeding with unauthenticated state");
            setLoading(false);
          }
        }, 8000); // 8 second timeout

        // Try to get cached session first (faster)
        const { data: { session }, error } = await supabase.auth.getSession();
        
        if (isMounted) {
          clearTimeout(timeout);
          
          if (error) {
            throw error;
          }
          
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error("Auth error:", err);
          
          // Retry logic for transient network errors
          if (retryCount < maxRetries) {
            retryCount++;
            console.log(`Retrying auth initialization (${retryCount}/${maxRetries})...`);
            setTimeout(initializeAuth, 2000 * retryCount); // Exponential backoff
          } else {
            // Give up and proceed without auth
            setLoading(false);
          }
        }
      }
    };

    initializeAuth();

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (isMounted) {
          setSession(session);
          setUser(session?.user ?? null);
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
=======
    let hasRestoredSession = false;

    const syncSession = (nextSession: Session | null) => {
      if (!isMounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (hasRestoredSession) {
        setLoading(false);
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        syncSession(session);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      hasRestoredSession = true;
      syncSession(session);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
    };
  }, []);

  const signOut = async () => {
    setLoading(true);
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
