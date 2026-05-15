import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { FileText, Clock, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";

interface HistoryItem {
  id: string;
  overall_score: number | null;
  grade: string | null;
  summary: string | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  detailed_feedback: string | null;
  suggestions: string[] | null;
  study_recommendations: string[] | null;
  created_at: string;
  assignments: {
    title: string;
    subject: string | null;
    student_name: string | null;
    grade_level: string | null;
  };
}

interface Props {
  refreshKey: number;
  onSelectResult: (result: HistoryItem) => void;
}

const GradeHistorySidebar = ({ refreshKey, onSelectResult }: Props) => {
  const { user } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const [results, setResults] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const timeout = setTimeout(() => {
          console.warn("GradeHistorySidebar fetch timeout");
          setResults([]);
          setLoading(false);
        }, 10000);

        const { data, error } = await supabase
          .from("grading_results")
          .select("*, assignments(title, subject, student_name, grade_level)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false })
          .limit(30);

        clearTimeout(timeout);
        if (error) throw error;
        setResults((data as any) || []);
      } catch (err) {
        console.error("Failed to fetch history:", err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, [user, refreshKey]);

  const getScoreColor = (score: number | null) => {
    if (!score) return "text-muted-foreground";
    if (score >= 80) return "text-emerald-500";
    if (score >= 60) return "text-yellow-500";
    if (score >= 40) return "text-orange-500";
    return "text-red-500";
  };

  const getScoreBg = (score: number | null) => {
    if (!score) return "bg-muted";
    if (score >= 80) return "bg-emerald-500/15";
    if (score >= 60) return "bg-yellow-500/15";
    if (score >= 40) return "bg-orange-500/15";
    return "bg-red-500/15";
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHrs = Math.floor(diffMins / 60);
    if (diffHrs < 24) return `${diffHrs}h ago`;
    const diffDays = Math.floor(diffHrs / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  return (
    <Sidebar collapsible="icon" side="left" className="border-r border-border">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <Clock size={14} />
            {!collapsed && "History"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 size={16} className="animate-spin text-muted-foreground" />
              </div>
            ) : results.length === 0 ? (
              !collapsed && (
                <p className="text-xs text-muted-foreground px-3 py-4">
                  No grading history yet. Grade an assignment to see it here.
                </p>
              )
            ) : (
              <ScrollArea className="h-[calc(100vh-8rem)]">
                <SidebarMenu>
                  {results.map((r) => (
                    <SidebarMenuItem key={r.id}>
                      <SidebarMenuButton
                        onClick={() => onSelectResult(r)}
                        className="h-auto py-2.5 px-2"
                        tooltip={collapsed ? (r.assignments?.title || "Untitled") : undefined}
                      >
                        {collapsed ? (
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${getScoreBg(r.overall_score)} ${getScoreColor(r.overall_score)}`}>
                            {r.grade || "?"}
                          </div>
                        ) : (
                          <div className="flex items-start gap-2.5 w-full min-w-0">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${getScoreBg(r.overall_score)} ${getScoreColor(r.overall_score)}`}>
                              {r.grade || "?"}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-foreground truncate">
                                {r.assignments?.title || "Untitled"}
                              </p>
                              <p className="text-[10px] text-muted-foreground truncate">
                                {r.overall_score !== null ? `${r.overall_score}/100` : "—"} · {formatDate(r.created_at)}
                              </p>
                            </div>
                          </div>
                        )}
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </ScrollArea>
            )}
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
};

export default GradeHistorySidebar;
