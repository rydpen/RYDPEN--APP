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
    let retryCount = 0;
    const maxRetries = 2;

    const initializeAuth = async () => {
      try {
        // Set a shorter timeout (2s) - cached session should be instant
        const timeout = setTimeout(() => {
          if (isMounted) {
            console.warn("Auth check timeout - proceeding with unauthenticated state");
            setLoading(false);
          }
        }, 2000); // Reduced from 8s to 2s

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
            setTimeout(initializeAuth, 1000 * retryCount); // Exponential backoff: 1s, 2s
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
