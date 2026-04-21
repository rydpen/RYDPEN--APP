import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, RefreshCw, Loader2 } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import type { GradingRow } from "./types";

interface Props {
  results: GradingRow[];
}

type ChatMsg = { role: "user" | "assistant"; content: string };

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-class`;

export default function AiClassAnalyst({ results }: Props) {
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Compact context built client-side (no PII beyond what's already in user's data)
  const buildContext = () => {
    const byStudent: Record<string, { scores: number[]; subjects: Set<string> }> = {};
    const bySubject: Record<string, number[]> = {};
    results.forEach((r) => {
      const name = r.assignments?.student_name || "Unknown";
      const subj = r.assignments?.subject || "General";
      if (!byStudent[name]) byStudent[name] = { scores: [], subjects: new Set() };
      byStudent[name].scores.push(r.overall_score ?? 0);
      byStudent[name].subjects.add(subj);
      if (!bySubject[subj]) bySubject[subj] = [];
      bySubject[subj].push(r.overall_score ?? 0);
    });
    const students = Object.entries(byStudent).map(([name, d]) => ({
      name,
      avg: Math.round(d.scores.reduce((a, b) => a + b, 0) / d.scores.length),
      papers: d.scores.length,
      subjects: Array.from(d.subjects),
    }));
    const subjects = Object.entries(bySubject).map(([name, s]) => ({
      name,
      avg: Math.round(s.reduce((a, b) => a + b, 0) / s.length),
      papers: s.length,
    }));
    const allScores = results.map((r) => r.overall_score ?? 0);
    const classAvg = allScores.length ? Math.round(allScores.reduce((a, b) => a + b, 0) / allScores.length) : 0;
    return {
      classAvg,
      totalPapers: results.length,
      students: students.sort((a, b) => a.avg - b.avg).slice(0, 30),
      subjects,
    };
  };

  const fetchSummary = async () => {
    if (results.length === 0) return;
    setSummaryLoading(true);
    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ mode: "summary", context: buildContext() }),
      });
      if (resp.status === 429) { toast.error("Too many requests — try again in a minute"); return; }
      if (resp.status === 402) { toast.error("AI credits exhausted. Add funds in Lovable settings."); return; }
      if (!resp.ok) throw new Error("Analyst failed");
      const json = await resp.json();
      setSummary(json.text || "");
    } catch (e) {
      toast.error("Could not generate summary");
    } finally {
      setSummaryLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const q = input.trim();
    if (!q || chatLoading) return;
    const userMsg: ChatMsg = { role: "user", content: q };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setChatLoading(true);
    try {
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({
          mode: "chat",
          question: q,
          history: messages.slice(-6),
          context: buildContext(),
        }),
      });
      if (resp.status === 429) { toast.error("Too many requests"); return; }
      if (resp.status === 402) { toast.error("AI credits exhausted"); return; }
      if (!resp.ok) throw new Error("Chat failed");
      const json = await resp.json();
      setMessages((p) => [...p, { role: "assistant", content: json.text || "Sorry, no response." }]);
    } catch (e) {
      setMessages((p) => [...p, { role: "assistant", content: "Could not reach the analyst. Try again." }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden">
      <div className="px-5 py-4 border-b border-border flex items-center justify-between">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-1.5">
          <Sparkles size={14} className="text-primary" /> AI Class Analyst
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={fetchSummary}
          disabled={summaryLoading || results.length === 0}
          className="h-7 text-xs gap-1"
        >
          {summaryLoading ? <Loader2 size={12} className="animate-spin" /> : <RefreshCw size={12} />}
          Refresh
        </Button>
      </div>

      {/* Summary */}
      <div className="p-5 border-b border-border bg-background/30">
        {results.length === 0 ? (
          <p className="text-xs text-muted-foreground italic">Grade some assignments to unlock AI insights.</p>
        ) : summaryLoading && !summary ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 size={12} className="animate-spin" /> Analysing your class…
          </div>
        ) : summary ? (
          <div className="prose prose-sm dark:prose-invert max-w-none text-sm">
            <ReactMarkdown>{summary}</ReactMarkdown>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">No summary yet. Click refresh.</p>
        )}
      </div>

      {/* Chat */}
      <div className="flex flex-col">
        <div ref={scrollRef} className="px-5 py-4 space-y-3 max-h-[280px] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">
              Ask anything about your class — e.g. "Which subject needs most attention?", "How is Joy doing?"
            </p>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={`text-xs rounded-lg px-3 py-2 ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground ml-8"
                    : "bg-muted text-foreground mr-8"
                }`}
              >
                {m.role === "assistant" ? (
                  <div className="prose prose-xs dark:prose-invert max-w-none">
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                  </div>
                ) : (
                  m.content
                )}
              </div>
            ))
          )}
          {chatLoading && (
            <div className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Loader2 size={11} className="animate-spin" /> Thinking…
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => { e.preventDefault(); send(); }}
          className="px-5 py-3 border-t border-border flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your class…"
            disabled={chatLoading || results.length === 0}
            className="h-8 text-xs"
          />
          <Button type="submit" size="sm" className="h-8 px-3" disabled={chatLoading || !input.trim()}>
            <Send size={12} />
          </Button>
        </form>
      </div>
    </div>
  );
}