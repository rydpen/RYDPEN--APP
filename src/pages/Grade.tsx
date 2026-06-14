import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import { Sparkles, Paperclip, Camera, Send, X, Loader2, Copy, Check, Download, Share2, ArrowLeft, BookOpen, ChevronDown, FileText, Mic, MicOff, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useActiveClass } from "@/contexts/ActiveClassContext";
import { useAuth } from "@/contexts/AuthContext";
import GradingResultCard from "@/components/GradingResultCard";
import GradeHistorySidebar from "@/components/GradeHistorySidebar";
import { exportAsPDF, exportAsPPTX, exportAsExcel, shareToWhatsApp } from "@/lib/exportUtils";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { useNavigate, Link } from "react-router-dom";
import { useTypingEffect } from "@/hooks/useTypingEffect";
import AttachmentChip, { Attachment } from "@/components/AttachmentChip";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import ClassSwitcher from "@/components/ClassSwitcher";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface RubricOption {
  id: string;
  name: string;
  subject: string | null;
  criteria: any[];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  images?: string[];
  result?: any;
  loading?: boolean;
  isNew?: boolean; // flag for typing animation
}

const SUGGESTIONS = [
  "Grade assignments",
  "Plan lessons",
  "Build rubrics",
  "Generate feedback",
  "Explain concepts",
  "Create activities",
  "Analyse class performance",
  "Answer curriculum questions",
  "Suggest teaching strategies",
  "Write assessments",
];

/* ─── Typing Message Bubble ─── */
function TypingBubble({ content, isNew }: { content: string; isNew?: boolean }) {
  const { displayedText, isTyping } = useTypingEffect(content, !!isNew, 8);

  return (
    <div className="relative">
      <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:mb-2 prose-headings:mt-3 prose-p:mb-2 prose-ul:mb-2 prose-ol:mb-2 prose-li:mb-0.5 prose-blockquote:border-primary/30 prose-blockquote:text-muted-foreground prose-code:text-primary prose-code:bg-primary/10 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
        <ReactMarkdown>{displayedText || ""}</ReactMarkdown>
      </div>
      {isTyping && (
        <span className="inline-block w-1.5 h-4 bg-foreground/70 animate-pulse ml-0.5 -mb-0.5 rounded-sm" />
      )}
    </div>
  );
}

const GradeContent = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { activeClassId } = useActiveClass();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [sending, setSending] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [displayName, setDisplayName] = useState<string | null>(null);
  const [usageInfo, setUsageInfo] = useState<{ used: number; limit: number | null; remaining: number | null; unlimited: boolean } | null>(null);
  const [rubrics, setRubrics] = useState<RubricOption[]>([]);
  const [selectedRubric, setSelectedRubric] = useState<RubricOption | null>(null);

  const MAX_FILES = 10;
  const MAX_TOTAL_BYTES = 50 * 1024 * 1024;

  const appendTranscript = useCallback((text: string) => {
    setInput((prev) => (prev ? prev.trimEnd() + " " + text.trim() : text.trim()));
  }, []);
  const voice = useVoiceInput(appendTranscript);

  // Manual voice-note fallback when speech recognition is unavailable or fails
  const [voiceFallbackOpen, setVoiceFallbackOpen] = useState(false);
  const [voiceDraft, setVoiceDraft] = useState("");

  // If recognition errors out, surface a friendly fallback editor instead of the raw error.
  useEffect(() => {
    if (voice.error && voice.error !== "unsupported") {
      const reason =
        voice.error === "not-allowed"
          ? "Microphone access was blocked."
          : voice.error === "no-speech"
          ? "We didn't catch any speech."
          : voice.error === "audio-capture"
          ? "No microphone was detected."
          : "Speech recognition isn't working right now.";
      toast({
        title: "Voice input unavailable",
        description: reason + " You can type your note instead.",
      });
      setVoiceFallbackOpen(true);
      voice.clearError();
    }
  }, [voice.error]);

  const handleMicClick = () => {
    if (!voice.supported) {
      setVoiceFallbackOpen(true);
      return;
    }
    voice.toggle();
  };

  const insertVoiceDraft = () => {
    const text = voiceDraft.trim();
    if (text) appendTranscript(text);
    setVoiceDraft("");
    setVoiceFallbackOpen(false);
  };

  const fetchUsage = async () => {
    try {
      const timeout = setTimeout(() => {
        console.warn("Usage check timeout");
        setUsageInfo({ used: 0, limit: 10, remaining: 10, unlimited: false });
      }, 5000);
      const { data } = await supabase.functions.invoke("grade-assignment", { body: { checkUsage: true } });
      clearTimeout(timeout);
      if (data) setUsageInfo(data);
    } catch (e) {
      console.error("Failed to fetch usage:", e);
      setUsageInfo({ used: 0, limit: 10, remaining: 10, unlimited: false });
    }
  };

  useEffect(() => {
    if (user) {
      fetchUsage();
      // Load rubrics
      const loadRubrics = async () => {
        try {
          const timeout = setTimeout(() => {
            console.warn("Rubrics load timeout");
            setRubrics([]);
          }, 5000);
          const { data, error } = await supabase
            .from("rubrics")
            .select("id, name, subject, criteria")
            .eq("user_id", user.id)
            .order("updated_at", { ascending: false });
          clearTimeout(timeout);
          if (error) throw error;
          setRubrics((data as any) || []);
        } catch (err) {
          console.error("Failed to load rubrics:", err);
          setRubrics([]);
        }
      };
      loadRubrics();
    }
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!user) return;
    const fetchName = async () => {
      try {
        const timeout = setTimeout(() => {
          console.warn("Profile load timeout");
          setDisplayName(user.email?.split("@")[0] || null);
        }, 5000);
        const { data, error } = await supabase.from("profiles").select("display_name").eq("user_id", user.id).single();
        clearTimeout(timeout);
        if (error) throw error;
        setDisplayName(data?.display_name || user.email?.split("@")[0] || null);
      } catch (err) {
        console.error("Failed to load profile:", err);
        setDisplayName(user.email?.split("@")[0] || null);
      }
    };
    fetchName();
  }, [user]);

  // Pick up a seeded prompt from Quick Analysis ("Discuss in Rydpen AI")
  useEffect(() => {
    try {
      const seed = sessionStorage.getItem("rydpen_seed_prompt");
      if (seed) {
        sessionStorage.removeItem("rydpen_seed_prompt");
        setInput(seed);
        setTimeout(() => inputRef.current?.focus(), 50);
      }
    } catch {}
  }, []);

  const simulateProgress = (id: string, sizeBytes: number) => {
    // Ease-out simulation scaled by file size, capped 1.5–3s
    const duration = Math.min(3000, Math.max(1500, sizeBytes / 50_000));
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2);
      const pct = eased * 100;
      setAttachments((prev) =>
        prev.map((a) =>
          a.id === id && a.status === "uploading"
            ? t >= 1
              ? { ...a, progress: 100, status: "done" }
              : { ...a, progress: pct }
            : a
        )
      );
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const handleFilesAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;

    const currentBytes = attachments.reduce((s, a) => s + a.file.size, 0);
    const slotsLeft = MAX_FILES - attachments.length;
    if (slotsLeft <= 0) {
      toast({ title: "Attachment limit", description: `Maximum ${MAX_FILES} files per message.`, variant: "destructive" });
      return;
    }
    const accepted = files.slice(0, slotsLeft);
    const newTotal = currentBytes + accepted.reduce((s, f) => s + f.size, 0);
    if (newTotal > MAX_TOTAL_BYTES) {
      toast({ title: "Files too large", description: "Combined size exceeds 50MB.", variant: "destructive" });
      return;
    }

    const newAtts: Attachment[] = accepted.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      progress: 0,
      status: "uploading",
    }));
    setAttachments((prev) => [...prev, ...newAtts]);
    newAtts.forEach((a) => simulateProgress(a.id, a.file.size));
  };

  const removeAttachment = (id: string) => {
    setAttachments((prev) => {
      const target = prev.find((a) => a.id === id);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((a) => a.id !== id);
    });
  };

  const isGradingRequest = (text: string, hasImages: boolean): boolean => {
    // Attachments are the strongest signal — always grade.
    if (hasImages) return true;
    // Otherwise require an explicit grade verb at the START of the message.
    // Mentioning "test" or "essay" in a question must NOT trigger grading.
    const t = text.trim().toLowerCase();
    if (!t) return false;
    const explicitStarts = [
      "grade this", "grade the", "grade my",
      "mark this", "mark the", "mark my",
      "score this", "score the",
      "evaluate this", "evaluate the",
      "assess this", "assess the",
      "check this answer", "check the answer",
    ];
    return explicitStarts.some((p) => t.startsWith(p));
  };

  const handleSend = async () => {
    if (!user || sending) return;
    if (!input.trim() && attachments.length === 0) return;
    if (voice.listening) voice.stop();
    if (attachments.some((a) => a.status === "uploading")) {
      toast({ title: "Still uploading", description: "Please wait for attachments to finish." });
      return;
    }

    if (usageInfo && !usageInfo.unlimited && usageInfo.remaining !== null && usageInfo.remaining <= 0) {
      toast({
        title: "Monthly limit reached",
        description: "You've used all 10 free messages this month. Upgrade your plan to continue.",
        variant: "destructive",
      });
      return;
    }

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: input.trim(),
      images:
        attachments.length > 0
          ? attachments.map((a) => a.preview || "").filter(Boolean)
          : undefined,
    };

    const loadingMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      loading: true,
    };

    setMessages((prev) => [...prev, userMsg, loadingMsg]);
    const currentInput = input.trim();
    const currentFiles = attachments.map((a) => a.file);
    setInput("");
    setAttachments([]);
    setSending(true);

    try {
<<<<<<< HEAD
      // Timeout wrapper for API calls
      const invokeWithTimeout = async (fn: Promise<any>, timeoutMs = 30000) => {
        return Promise.race([
          fn,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Request timeout - please try again")), timeoutMs)
          ),
        ]);
      };

      const hasImages = currentImages.length > 0;
=======
      const hasImages = currentFiles.length > 0;
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
      const shouldGrade = isGradingRequest(currentInput, hasImages);

      if (!shouldGrade && !hasImages) {
        const history = messages
          .filter((m) => !m.loading && m.content)
          .map((m) => ({ role: m.role, content: m.content }));

        const { data, error } = (await invokeWithTimeout(
          supabase.functions.invoke("grade-assignment", {
            body: { chatMessage: currentInput, history },
          })
        )) as any;

        if (error) throw error;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === loadingMsg.id
              ? { ...m, loading: false, content: data.chatResponse || "I'm here to help!", isNew: true }
              : m
          )
        );
      } else {
        const imageUrls: string[] = [];
        for (const file of currentFiles) {
          const ext = file.name.split(".").pop();
          const path = `${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
          const { error: uploadError } = await supabase.storage.from("assignments").upload(path, file);
          if (uploadError) throw uploadError;
          imageUrls.push(path);
        }

        const input_type = currentInput && hasImages ? "both" : hasImages ? "image" : "text";
        const title = currentInput.slice(0, 60) || currentFiles[0]?.name || "Untitled Assignment";

        const { data: assignment, error: insertError } = await supabase
          .from("assignments")
          .insert({ user_id: user.id, title, text_content: currentInput || null, image_urls: imageUrls.length > 0 ? imageUrls : null, input_type, class_id: activeClassId } as any)
          .select()
          .single();

        if (insertError) throw insertError;

        const gradeBody: any = { assignmentId: assignment.id };
        if (selectedRubric) {
          gradeBody.rubricCriteria = selectedRubric.criteria;
          gradeBody.rubricName = selectedRubric.name;
        }

        const { data, error } = (await invokeWithTimeout(
          supabase.functions.invoke("grade-assignment", {
            body: gradeBody,
          })
        )) as any;

        if (error) throw error;

        const jobId = data?.job_id;
        if (!jobId) throw new Error("No job id returned from grading");

        // Poll grading_jobs for completion
        const startedAt = Date.now();
        const TIMEOUT_MS = 180_000;
        let finalResult: any = null;
        while (Date.now() - startedAt < TIMEOUT_MS) {
          await new Promise((r) => setTimeout(r, 2000));
          const { data: job } = await supabase
            .from("grading_jobs")
            .select("status, progress, result_id, error")
            .eq("id", jobId)
            .single();
          if (!job) continue;
          if (job.progress) {
            setMessages((prev) =>
              prev.map((m) => (m.id === loadingMsg.id ? { ...m, content: job.progress } : m))
            );
          }
          if (job.status === "failed") throw new Error(job.error || "Grading failed");
          if (job.status === "complete" && job.result_id) {
            const { data: gr } = await supabase
              .from("grading_results")
              .select("*")
              .eq("id", job.result_id)
              .single();
            finalResult = gr;
            break;
          }
        }
        if (!finalResult) throw new Error("Grading timed out");

        setMessages((prev) =>
          prev.map((m) =>
            m.id === loadingMsg.id
              ? { ...m, loading: false, content: finalResult.summary, result: finalResult, isNew: true }
              : m
          )
        );
        setRefreshKey((k) => k + 1);
      }
    } catch (err: any) {
      console.error("Error:", err);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === loadingMsg.id
            ? { ...m, loading: false, content: err.message || "Something went wrong. Please try again." }
            : m
        )
      );
      toast({ title: "Error", description: err.message || "Something went wrong", variant: "destructive" });
    } finally {
      setSending(false);
      fetchUsage();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleCopyResult = (msg: ChatMessage) => {
    if (!msg.result) return;
    const r = msg.result;
    const text = `Grade: ${r.grade} (${r.overall_score}/100)\n\n${r.summary}\n\nStrengths:\n${r.strengths?.map((s: string) => `• ${s}`).join("\n")}\n\nAreas for Improvement:\n${r.weaknesses?.map((w: string) => `• ${w}`).join("\n")}\n\nDetailed Feedback:\n${r.detailed_feedback}\n\n— Powered by Rydpen AI`;
    navigator.clipboard.writeText(text);
    setCopiedId(msg.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSelectHistory = (historyItem: any) => {
    const r = historyItem;
    const resultMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: r.summary || "",
      result: {
        overall_score: r.overall_score,
        grade: r.grade,
        summary: r.summary,
        strengths: r.strengths,
        weaknesses: r.weaknesses,
        detailed_feedback: r.detailed_feedback,
        suggestions: r.suggestions,
        study_recommendations: r.study_recommendations,
      },
    };
    setMessages([
      { id: crypto.randomUUID(), role: "user", content: r.assignments?.title || "Previous assignment" },
      resultMsg,
    ]);
  };

  const formDataFor = () => ({ title: "", subject: "", grade_level: "", student_name: "" });

  const isWelcome = messages.length === 0;
  const firstName = displayName?.split(" ")[0] || "";

  const hour = new Date().getHours();
  const timeGreeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const greetingEmoji = hour < 12 ? "🌅" : hour < 17 ? "👋" : "🌙";

  const heroCards = [
    {
      icon: FileText,
      title: "Grade an assignment",
      desc: "Upload a paper or snap a photo for instant scored feedback.",
      action: () => {
        setInput("Grade this assignment");
        setTimeout(() => inputRef.current?.focus(), 0);
      },
    },
    {
      icon: BookOpen,
      title: "Plan a lesson",
      desc: "Generate a CBC-aligned lesson plan in seconds.",
      action: () => {
        setInput("Plan a lesson on ");
        setTimeout(() => inputRef.current?.focus(), 0);
      },
    },
    {
      icon: BarChart3,
      title: "Quick class analysis",
      desc: "Type in scores and see class performance instantly.",
      action: () => navigate("/quick-analysis"),
    },
  ];

  return (
    <div className="h-screen flex w-full overflow-hidden bg-background">
      <GradeHistorySidebar refreshKey={refreshKey} onSelectResult={handleSelectHistory} />

      <div className="flex-1 flex flex-col h-screen overflow-hidden min-w-0">
        {/* Header */}
        <header className="h-12 flex items-center border-b border-border px-2 sm:px-3 flex-shrink-0 bg-background/80 backdrop-blur-md">
          <SidebarTrigger className="shrink-0" />
          <div className="flex items-center gap-2 ml-2 flex-1 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <Sparkles size={13} className="text-primary" />
            </div>
            <span className="text-sm font-semibold text-foreground truncate">Rydpen AI</span>
          </div>
          {usageInfo && !usageInfo.unlimited && (
            <span className={`text-[10px] sm:text-xs mr-2 px-2 py-0.5 rounded-full shrink-0 ${usageInfo.remaining && usageInfo.remaining > 3 ? 'bg-muted text-muted-foreground' : 'bg-destructive/10 text-destructive'}`}>
              {usageInfo.remaining}/{usageInfo.limit}
            </span>
          )}
          <div className="mr-2 shrink-0">
            <ClassSwitcher />
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="text-xs text-muted-foreground shrink-0 hidden sm:flex"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={14} className="mr-1" />
            Dashboard
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden shrink-0 text-muted-foreground"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft size={16} />
          </Button>
        </header>

        {/* Chat area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="max-w-2xl mx-auto px-3 sm:px-4">
            {isWelcome ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-2 py-8">
                <div className="text-5xl sm:text-6xl mb-5 select-none" aria-hidden>
                  {greetingEmoji}
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-foreground mb-1.5 tracking-tight">
                  {displayName ? `${timeGreeting}, ${firstName}` : `${timeGreeting}`}
                </h1>
                <p className="text-muted-foreground text-sm sm:text-base mb-8">
                  What would you like to work on?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 w-full max-w-2xl">
                  {heroCards.map((c) => {
                    const Icon = c.icon;
                    return (
                      <button
                        key={c.title}
                        onClick={c.action}
                        className="group flex flex-col items-start text-left gap-2 p-4 rounded-2xl border border-border bg-card hover:bg-accent/40 hover:border-foreground/20 transition-all"
                      >
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Icon size={15} className="text-primary" />
                        </div>
                        <span className="text-sm font-medium text-foreground leading-tight">
                          {c.title}
                        </span>
                        <span className="text-xs text-muted-foreground leading-relaxed">
                          {c.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="space-y-5 py-4 sm:py-6">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] sm:max-w-[75%] space-y-2">
                        {msg.images && msg.images.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 justify-end">
                            {msg.images.map((src, i) => (
                              <img key={i} src={src} alt="" className="w-16 h-16 sm:w-20 sm:h-20 rounded-lg object-cover border border-border" />
                            ))}
                          </div>
                        )}
                        {msg.content && (
                          <div className="bg-primary text-primary-foreground rounded-2xl rounded-br-sm px-3.5 py-2.5 text-sm leading-relaxed">
                            {msg.content}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="max-w-[92%] sm:max-w-[85%] space-y-3">
                        {/* AI avatar */}
                        <div className="flex items-start gap-2.5">
                          <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                            <Sparkles size={13} className="text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            {msg.loading ? (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                                <div className="flex gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                                  <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                                </div>
                                <span className="text-xs">Thinking...</span>
                              </div>
                            ) : msg.result ? (
                              <div className="space-y-3">
                                <GradingResultCard
                                  result={msg.result}
                                  title=""
                                  studentName={msg.result.student_name}
                                  subject={msg.result.subject}
                                  gradeLevel={msg.result.grade_level}
                                  assignmentId={msg.result.assignment_id}
                                  onUpdated={(patch) =>
                                    setMessages((prev) =>
                                      prev.map((m) =>
                                        m.id === msg.id ? { ...m, result: { ...m.result, ...patch } } : m
                                      )
                                    )
                                  }
                                />
                                <div className="flex flex-wrap gap-1.5">
                                  <Button variant="ghost" size="sm" className="h-7 rounded-lg text-[11px] text-muted-foreground hover:text-foreground" onClick={() => handleCopyResult(msg)}>
                                    {copiedId === msg.id ? <Check size={11} /> : <Copy size={11} />}
                                    {copiedId === msg.id ? "Copied" : "Copy"}
                                  </Button>
                                  <Button variant="ghost" size="sm" className="h-7 rounded-lg text-[11px] text-muted-foreground hover:text-foreground" onClick={() => exportAsPDF(msg.result, formDataFor())}>
                                    <Download size={11} /> PDF
                                  </Button>
                                  <Button variant="ghost" size="sm" className="h-7 rounded-lg text-[11px] text-muted-foreground hover:text-foreground" onClick={() => exportAsExcel(msg.result, formDataFor())}>
                                    <Download size={11} /> CSV
                                  </Button>
                                  <Button variant="ghost" size="sm" className="h-7 rounded-lg text-[11px] text-muted-foreground hover:text-foreground" onClick={() => shareToWhatsApp(msg.result, formDataFor())}>
                                    <Share2 size={11} /> Share
                                  </Button>
                                </div>
                              </div>
                            ) : (
                              <div className="text-sm text-foreground leading-relaxed">
                                <TypingBubble content={msg.content} isNew={msg.isNew} />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Input bar */}
        <div className="bg-background px-2 sm:px-4 py-2 sm:py-3 flex-shrink-0">
          <div className="max-w-2xl mx-auto">
            {/* Rubric selector */}
            <div className="flex items-center gap-2 mb-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs h-7 rounded-lg border-border">
                    <BookOpen size={12} />
                    {selectedRubric ? selectedRubric.name : "No rubric"}
                    <ChevronDown size={11} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuItem onClick={() => setSelectedRubric(null)} className="text-xs">
                    No rubric (free-form grading)
                  </DropdownMenuItem>
                  {rubrics.length > 0 && <DropdownMenuSeparator />}
                  {rubrics.map((r) => (
                    <DropdownMenuItem key={r.id} onClick={() => setSelectedRubric(r)} className="text-xs">
                      <div>
                        <span className="font-medium">{r.name}</span>
                        {r.subject && <span className="text-muted-foreground ml-1">· {r.subject}</span>}
                      </div>
                    </DropdownMenuItem>
                  ))}
                  {rubrics.length === 0 && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild className="text-xs">
                        <Link to="/rubrics" className="text-primary">
                          <BookOpen size={12} className="mr-1.5" /> Create a rubric
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              {selectedRubric && (
                <span className="text-[10px] text-muted-foreground">
                  {selectedRubric.criteria.length} criteria
                </span>
              )}
            </div>
            {attachments.length > 0 && (
              <div className="flex gap-1.5 mb-2 overflow-x-auto pb-1">
                {attachments.map((a) => (
                  <AttachmentChip key={a.id} att={a} onRemove={removeAttachment} />
                ))}
              </div>
            )}
            {voice.listening && (
              <div
                aria-live="polite"
                className="mb-2 flex items-center gap-2 text-[11px] text-muted-foreground px-2"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-destructive opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-destructive" />
                </span>
                Listening… {voice.interim && <span className="italic truncate">"{voice.interim}"</span>}
              </div>
            )}
            <div className="flex items-end gap-1.5 sm:gap-2 rounded-3xl border border-border bg-card p-2 sm:p-2.5 shadow-sm">
              <div className="flex shrink-0">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  aria-label="Attach files"
                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  title="Attach files"
                >
                  <Paperclip size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  aria-label="Take photo"
                  className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                  title="Take photo"
                >
                  <Camera size={16} />
                </button>
                <button
                  type="button"
                  onClick={handleMicClick}
                  aria-label={voice.listening ? "Stop voice input" : "Voice input"}
                  title={
                    voice.listening
                      ? "Tap to stop"
                      : voice.supported
                      ? "Voice input"
                      : "Voice input (type instead)"
                  }
                  className={`p-2 rounded-xl transition-colors ${
                    voice.listening
                      ? "text-destructive bg-destructive/10 hover:bg-destructive/20 motion-safe:animate-pulse"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {voice.listening ? <MicOff size={16} /> : <Mic size={16} />}
                </button>
              </div>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message Rydpen AI..."
                rows={1}
                className="flex-1 resize-none bg-transparent px-2 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[36px] max-h-[120px] min-w-0"
                style={{ height: "auto", overflow: "hidden" }}
                onInput={(e) => {
                  const t = e.target as HTMLTextAreaElement;
                  t.style.height = "auto";
                  t.style.height = Math.min(t.scrollHeight, 120) + "px";
                }}
              />
              <button
                onClick={handleSend}
                disabled={
                  sending ||
                  attachments.some((a) => a.status === "uploading") ||
                  (!input.trim() && attachments.length === 0)
                }
                className="w-9 h-9 flex items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-30 transition-colors shrink-0"
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              </button>
            </div>
            {isWelcome && (
              <div className="mt-2.5 flex flex-wrap justify-center gap-1.5">
                {SUGGESTIONS.slice(0, 3).map((s) => (
                  <button
                    key={s}
                    onClick={() => { setInput(s); inputRef.current?.focus(); }}
                    className="px-3 py-1.5 rounded-full border border-border text-xs text-muted-foreground hover:text-foreground hover:border-foreground/30 hover:bg-muted/50 transition-all whitespace-nowrap"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <p className="text-center text-[10px] text-muted-foreground/60 mt-1.5">
              Rydpen AI can make mistakes. Verify important information.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,application/pdf,.doc,.docx,.txt"
              multiple
              onChange={handleFilesAdd}
              className="hidden"
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFilesAdd}
              className="hidden"
            />
          </div>
        </div>
      </div>
      {/* Voice fallback: type your note when speech recognition isn't available */}
      <Dialog open={voiceFallbackOpen} onOpenChange={setVoiceFallbackOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mic size={18} /> Voice note
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {voice.supported
              ? "The mic isn't working right now — type or paste what you wanted to say and we'll add it to your message."
              : "Speech recognition isn't supported in this browser. Type or paste your note below and we'll add it to your message."}
          </p>
          <Textarea
            value={voiceDraft}
            onChange={(e) => setVoiceDraft(e.target.value)}
            placeholder="Type your note here…"
            className="min-h-[140px]"
            autoFocus
          />
          <DialogFooter className="gap-2 sm:gap-2">
            {voice.supported && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setVoiceFallbackOpen(false);
                  setTimeout(() => voice.start(), 150);
                }}
              >
                <Mic size={14} /> Try mic again
              </Button>
            )}
            <Button type="button" onClick={insertVoiceDraft} disabled={!voiceDraft.trim()}>
              Insert into message
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const Grade = () => (
  <SidebarProvider>
    <GradeContent />
  </SidebarProvider>
);

export default Grade;
