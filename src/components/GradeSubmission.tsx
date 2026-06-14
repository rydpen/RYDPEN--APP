import { useState, useRef } from "react";
import { Upload, FileText, X, Loader2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  onGradingComplete: () => void;
}

const GradeSubmission = ({ onGradingComplete }: Props) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string>("");
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [form, setForm] = useState({
    title: "",
    subject: "",
    grade_level: "",
    student_name: "",
    text_content: "",
  });

  const MAX_FILES = 10;
  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = [...images, ...files].slice(0, MAX_FILES);
    setImages(newImages);
    setPreviews(
      newImages.map((f) => (f.type.startsWith("image/") ? URL.createObjectURL(f) : "")),
    );
  };

  const removeImage = (idx: number) => {
    const newImages = images.filter((_, i) => i !== idx);
    setImages(newImages);
    setPreviews(newImages.map((f) => URL.createObjectURL(f)));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.text_content && images.length === 0) {
      toast({ title: "Please add content", description: "Enter text or upload images to grade.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    try {
      // Timeout wrapper
      const invokeWithTimeout = async (fn: Promise<any>, timeoutMs = 30000) => {
        return Promise.race([
          fn,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Request timeout - please try again")), timeoutMs)
          ),
        ]);
      };

      // Upload images
      const imageUrls: string[] = [];
      for (const file of images) {
        const ext = file.name.split(".").pop();
        const path = `${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("assignments")
          .upload(path, file);
        if (uploadError) throw uploadError;
        imageUrls.push(path);
      }

      // Determine input type
      const hasText = !!form.text_content.trim();
      const hasImages = imageUrls.length > 0;
      const input_type = hasText && hasImages ? "both" : hasImages ? "image" : "text";

      // Create assignment
      const { data: assignment, error: insertError } = await supabase
        .from("assignments")
        .insert({
          user_id: user.id,
          title: form.title,
          subject: form.subject || null,
          grade_level: form.grade_level || null,
          student_name: form.student_name || null,
          text_content: form.text_content || null,
          image_urls: imageUrls.length > 0 ? imageUrls : null,
          input_type,
        })
        .select()
        .single();

      if (insertError) throw insertError;

<<<<<<< HEAD
      // Call grading function with timeout
      const { data, error } = (await invokeWithTimeout(
        supabase.functions.invoke("grade-assignment", {
          body: { assignmentId: assignment.id },
        })
      )) as any;
=======
      // Call grading function
      setProgressLabel("Sending to AI…");
      const { data, error } = await supabase.functions.invoke("grade-assignment", {
        body: { assignmentId: assignment.id },
      });
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed

      if (error) throw error;

      const jobId = data?.job_id;
      if (!jobId) throw new Error("No job id returned");

      // Wait for job via realtime subscription, with slow polling as a fallback.
      const TIMEOUT_MS = 300_000;
      const finalResult = await new Promise<any>((resolve, reject) => {
        let settled = false;
        const finish = (fn: () => void) => {
          if (settled) return;
          settled = true;
          clearInterval(pollTimer);
          clearTimeout(timeoutTimer);
          supabase.removeChannel(channel);
          fn();
        };

        const handleJob = async (job: any) => {
          if (!job) return;
          if (job.progress) setProgressLabel(job.progress);
          if (job.status === "failed") {
            finish(() => reject(new Error(job.error || "Grading failed")));
            return;
          }
          if (job.status === "complete" && job.result_id) {
            const { data: gr } = await supabase
              .from("grading_results")
              .select("overall_score, grade")
              .eq("id", job.result_id)
              .single();
            finish(() => resolve(gr));
          }
        };

        const channel = supabase
          .channel(`grading_job_${jobId}`)
          .on(
            "postgres_changes",
            { event: "UPDATE", schema: "public", table: "grading_jobs", filter: `id=eq.${jobId}` },
            (payload) => handleJob(payload.new),
          )
          .subscribe();

        // Fallback poll (every 5s) in case realtime drops.
        const pollTimer = setInterval(async () => {
          const { data: job } = await supabase
            .from("grading_jobs")
            .select("status, progress, result_id, error")
            .eq("id", jobId)
            .maybeSingle();
          if (job) handleJob(job);
        }, 5000);

        const timeoutTimer = setTimeout(() => {
          finish(() => reject(new Error("Grading timed out. Please check the assignment shortly.")));
        }, TIMEOUT_MS);
      });

      toast({ title: "Grading complete!", description: `Score: ${finalResult.overall_score}/100 (${finalResult.grade})` });

      // Reset form
      setForm({ title: "", subject: "", grade_level: "", student_name: "", text_content: "" });
      setImages([]);
      setPreviews([]);
      onGradingComplete();
    } catch (err: any) {
      console.error("Grading error:", err);
      toast({ title: "Grading failed", description: err.message || "Something went wrong", variant: "destructive" });
    } finally {
      setSubmitting(false);
      setProgressLabel("");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-5">
      <h3 className="text-lg font-bold text-foreground">Submit Assignment for Grading</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Assignment Title *</label>
          <Input
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Math Quiz Chapter 5"
            className="bg-white/5 border-white/10"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Student Name</label>
          <Input
            value={form.student_name}
            onChange={(e) => setForm({ ...form, student_name: e.target.value })}
            placeholder="e.g. Jane Muthoni"
            className="bg-white/5 border-white/10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Subject</label>
          <Input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="e.g. Mathematics, English"
            className="bg-white/5 border-white/10"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Grade Level</label>
          <Input
            value={form.grade_level}
            onChange={(e) => setForm({ ...form, grade_level: e.target.value })}
            placeholder="e.g. Grade 8, Form 2"
            className="bg-white/5 border-white/10"
          />
        </div>
      </div>

      {/* Text input */}
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
          Student's Answer (text)
        </label>
        <Textarea
          value={form.text_content}
          onChange={(e) => setForm({ ...form, text_content: e.target.value })}
          placeholder="Paste or type the student's answer here..."
          className="bg-white/5 border-white/10 min-h-[120px]"
        />
      </div>

      {/* File upload — images, PDFs, DOCX, TXT */}
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1.5 block">
          Upload Photos or Documents (max {MAX_FILES}) — PNG, JPG, PDF, DOCX, TXT
        </label>
        <div className="flex flex-wrap gap-3">
          {images.map((file, idx) => (
            <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-white/10 bg-white/5 flex items-center justify-center">
              {previews[idx] ? (
                <img src={previews[idx]} alt={file.name} className="w-full h-full object-cover" />
              ) : (
                <div className="flex flex-col items-center justify-center text-muted-foreground p-1">
                  <FileText size={20} />
                  <span className="text-[9px] mt-0.5 uppercase">{file.name.split(".").pop()}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-0.5 right-0.5 bg-black/70 rounded-full p-0.5"
              >
                <X size={12} className="text-white" />
              </button>
            </div>
          ))}
          {images.length < MAX_FILES && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-lg border border-dashed border-white/20 flex flex-col items-center justify-center text-muted-foreground hover:border-white/40 transition-colors"
            >
              <Plus size={18} />
              <span className="text-[10px] mt-1">Add</span>
            </button>
          )}
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,application/pdf,.doc,.docx,.txt,.md"
          multiple
          onChange={handleImageAdd}
          className="hidden"
        />
      </div>

      <Button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl cta-solid font-semibold"
      >
        {submitting ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            {progressLabel || "AI is grading..."}
          </>
        ) : (
          <>
            <FileText size={16} />
            Grade Assignment
          </>
        )}
      </Button>
    </form>
  );
};

export default GradeSubmission;
