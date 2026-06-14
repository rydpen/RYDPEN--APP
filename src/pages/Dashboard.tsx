import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { useActiveClass } from "@/contexts/ActiveClassContext";
import ClassSwitcher from "@/components/ClassSwitcher";
import { LayoutDashboard, Users, FileBarChart, ArrowRight, Sparkles, Zap, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import OverviewTab from "@/components/dashboard/OverviewTab";
import StudentsTab from "@/components/dashboard/StudentsTab";
import ReportsTab from "@/components/dashboard/ReportsTab";
import DateRangeFilter, { type DateRange } from "@/components/dashboard/DateRangeFilter";
import TodaysActionItems from "@/components/dashboard/TodaysActionItems";
import AiClassAnalyst from "@/components/dashboard/AiClassAnalyst";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import type { GradingRow } from "@/components/dashboard/types";
import { useMemo } from "react";
import EmptyState from "@/components/EmptyState";

const Dashboard = () => {
  const { user } = useAuth();
  const { activeClassId } = useActiveClass();
  const [results, setResults] = useState<GradingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [displayName, setDisplayName] = useState("");
  const [dateRange, setDateRange] = useState<DateRange>({
    from: undefined,
    to: undefined,
    label: "All time",
  });

  useEffect(() => {
    if (!user) return;
    const load = async () => {
<<<<<<< HEAD
      try {
        // Set timeout for data fetching
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 10000); // 10 second timeout

        try {
          const [{ data: gradingData, error: gradingError }, { data: profile, error: profileError }] = await Promise.all([
            supabase
              .from("grading_results")
              .select("id, overall_score, grade, created_at, assignments(title, subject, student_name, grade_level)")
              .eq("user_id", user.id)
              .order("created_at", { ascending: true }),
            supabase
              .from("profiles")
              .select("display_name")
              .eq("user_id", user.id)
              .single(),
          ]);

          clearTimeout(timeout);

          if (gradingError) {
            console.warn("Grading data fetch error:", gradingError);
            setResults([]);
          } else {
            setResults((gradingData as any) || []);
          }

          if (profileError) {
            console.warn("Profile fetch error:", profileError);
            setDisplayName(user.email?.split("@")[0] || "there");
          } else {
            setDisplayName(profile?.display_name || user.email?.split("@")[0] || "there");
          }
        } catch (err) {
          console.error("Dashboard data fetch failed:", err);
          setResults([]);
          setDisplayName(user.email?.split("@")[0] || "there");
        }
      } finally {
        setLoading(false);
      }
=======
      const [{ data: gradingData }, { data: profile }] = await Promise.all([
        supabase
          .from("grading_results")
          .select("id, overall_score, grade, created_at, assignments(title, subject, student_name, grade_level, class_id)")
          .eq("user_id", user.id)
          .order("created_at", { ascending: true }),
        supabase
          .from("profiles")
          .select("display_name")
          .eq("user_id", user.id)
          .single(),
      ]);
      setResults((gradingData as any) || []);
      setDisplayName(profile?.display_name || user.email?.split("@")[0] || "there");
      setLoading(false);
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
    };
    load();
  }, [user]);

  const filteredResults = useMemo(() => {
    return results.filter((r) => {
      if (activeClassId) {
        const cid = (r.assignments as any)?.class_id;
        if (cid !== activeClassId) return false;
      }
      if (!dateRange.from && !dateRange.to) return true;
      const d = new Date(r.created_at);
      if (dateRange.from && d < dateRange.from) return false;
      if (dateRange.to) {
        const endOfDay = new Date(dateRange.to);
        endOfDay.setHours(23, 59, 59, 999);
        if (d > endOfDay) return false;
      }
      return true;
    });
  }, [results, dateRange, activeClassId]);

  if (loading) {
    return (
      <div className="min-h-screen pt-28 pb-24 flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <div className="w-4 h-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
          Loading dashboard...
        </div>
      </div>
    );
  }

  const isEmpty = results.length === 0;

  if (isEmpty) {
    return (
      <div className="min-h-screen pt-24 pb-24">
        <div className="container mx-auto px-4 sm:px-6 max-w-3xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">
              Welcome, {displayName} 👋
            </h1>
            <p className="text-sm text-muted-foreground">
              Pick where you'd like to start. Your dashboard fills in as you go.
            </p>
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <StarterCard
              to="/grade"
              icon={Sparkles}
              title="Grade with AI"
              body="Snap or upload papers. Get scores + feedback."
            />
            <StarterCard
              to="/quick-analysis"
              icon={Zap}
              title="Quick Analysis"
              body="Type or paste scores. Instant class insights."
            />
            <StarterCard
              to="/classes"
              icon={Layers}
              title="Set up classes"
              body="Group students by class or course."
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Welcome back, {displayName}</h1>
            <p className="text-sm text-muted-foreground">
              {results.length > 0
                ? `${results.length} papers graded · Last activity ${new Date(results[results.length - 1].created_at).toLocaleDateString()}`
                : "Get started by grading your first assignment"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ClassSwitcher />
            <DateRangeFilter value={dateRange} onChange={setDateRange} />
            <Link to="/grade">
              <Button className="cta-solid rounded-xl font-semibold gap-2 text-sm h-8">
                Grade <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </div>

        {/* Today's Action Items — always visible */}
        <TodaysActionItems results={filteredResults} />

        {/* Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="overview" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <LayoutDashboard size={13} /> Overview
            </TabsTrigger>
            <TabsTrigger value="students" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <Users size={13} /> Students
            </TabsTrigger>
            <TabsTrigger value="reports" className="gap-1.5 text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
              <FileBarChart size={13} /> Reports & ROI
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab results={filteredResults} />
          </TabsContent>
          <TabsContent value="students">
            <StudentsTab results={filteredResults} />
          </TabsContent>
          <TabsContent value="reports">
            <ReportsTab results={filteredResults} />
          </TabsContent>
        </Tabs>

      </div>

      {/* Floating AI Class Analyst */}
      <Sheet>
        <SheetTrigger asChild>
          <button
            aria-label="Open AI Class Analyst"
            className="fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 hover:scale-105 active:scale-95 transition-transform flex items-center justify-center"
          >
            <Sparkles size={22} />
          </button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full sm:max-w-md p-0 overflow-y-auto">
          <div className="p-4">
            <AiClassAnalyst results={filteredResults} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Dashboard;

function StarterCard({
  to,
  icon: Icon,
  title,
  body,
}: {
  to: string;
  icon: React.ComponentType<any>;
  title: string;
  body: string;
}) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-border bg-card p-5 hover:border-foreground/30 hover:shadow-sm transition-all text-left flex flex-col"
    >
      <div className="w-10 h-10 rounded-xl bg-muted/60 flex items-center justify-center mb-4 group-hover:bg-primary/10 transition-colors">
        <Icon className="w-4.5 h-4.5 text-foreground" size={18} />
      </div>
      <h3 className="text-sm font-semibold text-foreground mb-1">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed mb-3">{body}</p>
      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground mt-auto">
        Get started <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
      </span>
    </Link>
  );
}
