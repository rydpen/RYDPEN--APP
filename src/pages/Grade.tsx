import { useState, useRef } from "react";
import { Upload, FileText, X, Loader2, Plus, Camera, Copy, Check, Download, Share2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import ScrollReveal from "@/components/ScrollReveal";
import GradingResultCard from "@/components/GradingResultCard";
import { exportAsPDF, exportAsPPTX, exportAsExcel, shareToWhatsApp } from "@/lib/exportUtils";

const Grade = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    title: "",
    subject: "",
    grade_level: "",
    student_name: "",
    text_content: "",
  });

  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const newImages = [...images, ...files].slice(0, 5);
    setImages(newImages);
    setPreviews(newImages.map((f) => URL.createObjectURL(f)));
  };

  const removeImage = (idx: number) => {
    const newImages = images.filter((_, i) => i !== idx);
    setImages(newImages);
    setPreviews(newImages.map((f) => URL.createObjectURL(f)));
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setForm((prev) => ({ ...prev, text_content: prev.text_content + text }));
      toast({ title: "Pasted from clipboard!" });
    } catch {
      toast({ title: "Could not read clipboard", variant: "destructive" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.text_content && images.length === 0) {
      toast({ title: "Please add content", description: "Enter text or upload images to grade.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    setResult(null);
    try {
      const imageUrls: string[] = [];
      for (const file of images) {
        const ext = file.name.split(".").pop();
        const path = `${user.id}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage.from("assignments").upload(path, file);
        if (uploadError) throw uploadError;
        imageUrls.push(path);
      }

      const hasText = !!form.text_content.trim();
      const hasImages = imageUrls.length > 0;
      const input_type = hasText && hasImages ? "both" : hasImages ? "image" : "text";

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

      const { data, error } = await supabase.functions.invoke("grade-assignment", {
        body: { assignmentId: assignment.id },
      });

      if (error) throw error;

      setResult(data.result);
      toast({ title: "Grading complete!", description: `Score: ${data.result.overall_score}/100 (${data.result.grade})` });
    } catch (err: any) {
      console.error("Grading error:", err);
      toast({ title: "Grading failed", description: err.message || "Something went wrong", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyResult = () => {
    if (!result) return;
    const text = `Grade: ${result.grade} (${result.overall_score}/100)\n\n${result.summary}\n\nStrengths:\n${result.strengths?.map((s: string) => `• ${s}`).join("\n")}\n\nAreas for Improvement:\n${result.weaknesses?.map((w: string) => `• ${w}`).join("\n")}\n\nDetailed Feedback:\n${result.detailed_feedback}\n\nSuggestions:\n${result.suggestions?.map((s: string) => `• ${s}`).join("\n")}\n\nStudy Recommendations:\n${result.study_recommendations?.map((r: string) => `• ${r}`).join("\n")}\n\n— Powered by Rydpen AI`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast({ title: "Copied to clipboard!" });
  };

  const handleNewGrading = () => {
    setResult(null);
    setForm({ title: "", subject: "", grade_level: "", student_name: "", text_content: "" });
    setImages([]);
    setPreviews([]);
  };

  return (
    <div className="min-h-screen pt-28 pb-24">
      <div className="container mx-auto px-6 max-w-3xl">
        <ScrollReveal>
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Powered by Rydpen</p>
            <h1 className="text-4xl md:text-5xl font-extrabold text-foreground">AI Grading</h1>
            <p className="text-muted-foreground mt-3 text-sm max-w-lg mx-auto">
              Upload photos, take pictures, or paste student work — get instant AI-powered grading with detailed feedback.
            </p>
          </div>
        </ScrollReveal>

        {!result ? (
          <ScrollReveal>
            <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Assignment Title *</label>
                  <Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. Math Quiz Chapter 5" className="bg-background/50 border-border" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Student Name</label>
                  <Input value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} placeholder="e.g. Jane Muthoni" className="bg-background/50 border-border" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Subject</label>
                  <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="e.g. Mathematics, English" className="bg-background/50 border-border" />
                </div>
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Grade Level</label>
                  <Input value={form.grade_level} onChange={(e) => setForm({ ...form, grade_level: e.target.value })} placeholder="e.g. Grade 8, Form 2" className="bg-background/50 border-border" />
                </div>
              </div>

              {/* Text input with paste */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-medium text-muted-foreground">Student's Answer (text)</label>
                  <Button type="button" variant="ghost" size="sm" onClick={handlePaste} className="text-xs h-7 text-muted-foreground">
                    <Copy size={12} className="mr-1" /> Paste from clipboard
                  </Button>
                </div>
                <Textarea
                  value={form.text_content}
                  onChange={(e) => setForm({ ...form, text_content: e.target.value })}
                  placeholder="Paste or type the student's answer here..."
                  className="bg-background/50 border-border min-h-[120px]"
                />
              </div>

              {/* Image upload + camera */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Upload or Capture Photos (max 5)</label>
                <div className="flex flex-wrap gap-3">
                  {previews.map((src, idx) => (
                    <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-border">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={() => removeImage(idx)} className="absolute top-0.5 right-0.5 bg-black/70 rounded-full p-0.5">
                        <X size={12} className="text-white" />
                      </button>
                    </div>
                  ))}
                  {images.length < 5 && (
                    <>
                      <button type="button" onClick={() => fileInputRef.current?.click()} className="w-20 h-20 rounded-lg border border-dashed border-border flex flex-col items-center justify-center text-muted-foreground hover:border-foreground/40 transition-colors">
                        <Upload size={16} />
                        <span className="text-[10px] mt-1">Upload</span>
                      </button>
                      <button type="button" onClick={() => cameraInputRef.current?.click()} className="w-20 h-20 rounded-lg border border-dashed border-border flex flex-col items-center justify-center text-muted-foreground hover:border-foreground/40 transition-colors">
                        <Camera size={16} />
                        <span className="text-[10px] mt-1">Camera</span>
                      </button>
                    </>
                  )}
                </div>
                <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleImageAdd} className="hidden" />
                <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleImageAdd} className="hidden" />
              </div>

              <Button type="submit" disabled={submitting} className="w-full rounded-xl cta-solid font-semibold">
                {submitting ? (
                  <><Loader2 size={16} className="animate-spin" /> AI is grading...</>
                ) : (
                  <><FileText size={16} /> Grade Assignment</>
                )}
              </Button>
            </form>
          </ScrollReveal>
        ) : (
          <ScrollReveal>
            <div className="space-y-6">
              <GradingResultCard result={result} title={form.title} studentName={form.student_name} subject={form.subject} gradeLevel={form.grade_level} />

              {/* Export & Share bar */}
              <div className="glass-card rounded-2xl p-5">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Export & Share</h4>
                <div className="flex flex-wrap gap-3">
                  <Button variant="outline" size="sm" onClick={handleCopyResult} className="rounded-lg">
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? "Copied!" : "Copy Text"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportAsPDF(result, form)} className="rounded-lg">
                    <Download size={14} /> PDF
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportAsPPTX(result, form)} className="rounded-lg">
                    <Download size={14} /> PPTX
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => exportAsExcel(result, form)} className="rounded-lg">
                    <Download size={14} /> Excel
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => shareToWhatsApp(result, form)} className="rounded-lg">
                    <Share2 size={14} /> WhatsApp
                  </Button>
                </div>
              </div>

              <Button onClick={handleNewGrading} className="w-full rounded-xl cta-solid font-semibold">
                <Plus size={16} /> Grade Another Assignment
              </Button>
            </div>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
};

export default Grade;
