import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

export interface ClassRow {
  id: string;
  name: string;
  subject: string | null;
  grade_level: string | null;
  description: string | null;
  color: string | null;
  archived_at: string | null;
  created_at: string;
}

interface Ctx {
  classes: ClassRow[];
  loading: boolean;
  activeClassId: string | null; // null = all classes
  setActiveClassId: (id: string | null) => void;
  refresh: () => Promise<void>;
}

const ActiveClassContext = createContext<Ctx | undefined>(undefined);

const STORAGE_KEY = "rydpen.activeClassId";

export const ActiveClassProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [classes, setClasses] = useState<ClassRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeClassId, setActiveClassIdState] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(STORAGE_KEY);
  });

  const setActiveClassId = useCallback((id: string | null) => {
    setActiveClassIdState(id);
    if (typeof window !== "undefined") {
      if (id) localStorage.setItem(STORAGE_KEY, id);
      else localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const refresh = useCallback(async () => {
    if (!user) {
      setClasses([]);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from("classes")
      .select("id, name, subject, grade_level, description, color, archived_at, created_at")
      .eq("user_id", user.id)
      .is("archived_at", null)
      .order("created_at", { ascending: false });
    setClasses((data as any) || []);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // If active class disappears, fall back to "all".
  useEffect(() => {
    if (activeClassId && classes.length && !classes.some((c) => c.id === activeClassId)) {
      setActiveClassId(null);
    }
  }, [activeClassId, classes, setActiveClassId]);

  return (
    <ActiveClassContext.Provider value={{ classes, loading, activeClassId, setActiveClassId, refresh }}>
      {children}
    </ActiveClassContext.Provider>
  );
};

export const useActiveClass = () => {
  const ctx = useContext(ActiveClassContext);
  if (!ctx) throw new Error("useActiveClass must be used within ActiveClassProvider");
  return ctx;
};
