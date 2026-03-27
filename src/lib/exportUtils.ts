interface FormData {
  title: string;
  student_name?: string;
  subject?: string;
  grade_level?: string;
}

function buildPlainText(result: any, form: FormData): string {
  const lines = [
    `GRADING REPORT — ${form.title}`,
    `Powered by Rydpen AI`,
    ``,
    ...(form.student_name ? [`Student: ${form.student_name}`] : []),
    ...(form.subject ? [`Subject: ${form.subject}`] : []),
    ...(form.grade_level ? [`Grade Level: ${form.grade_level}`] : []),
    ``,
    `Score: ${result.overall_score}/100 (${result.grade})`,
    ``,
    result.summary,
    ``,
    `STRENGTHS:`,
    ...(result.strengths || []).map((s: string) => `• ${s}`),
    ``,
    `AREAS FOR IMPROVEMENT:`,
    ...(result.weaknesses || []).map((w: string) => `• ${w}`),
    ``,
    `DETAILED FEEDBACK:`,
    result.detailed_feedback || "",
    ``,
    `SUGGESTIONS:`,
    ...(result.suggestions || []).map((s: string) => `• ${s}`),
    ``,
    `STUDY RECOMMENDATIONS:`,
    ...(result.study_recommendations || []).map((r: string) => `• ${r}`),
    ``,
    `— Powered by Rydpen AI`,
  ];
  return lines.join("\n");
}

export function exportAsPDF(result: any, form: FormData) {
  const text = buildPlainText(result, form);
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;
  printWindow.document.write(`
    <html><head><title>Grading Report - ${form.title}</title>
    <style>
      body { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; padding: 20px; color: #222; }
      h1 { font-size: 22px; margin-bottom: 4px; }
      h2 { font-size: 16px; color: #666; margin-top: 24px; }
      .score { font-size: 36px; font-weight: bold; color: ${result.overall_score >= 80 ? '#059669' : result.overall_score >= 60 ? '#d97706' : '#dc2626'}; }
      .meta { color: #666; font-size: 13px; }
      ul { padding-left: 20px; }
      li { margin: 4px 0; font-size: 14px; }
      p { font-size: 14px; line-height: 1.6; }
      .footer { margin-top: 40px; font-size: 11px; color: #999; text-align: center; }
    </style></head><body>
      <h1>${form.title}</h1>
      <p class="meta">${[form.student_name, form.subject, form.grade_level].filter(Boolean).join(" · ")}</p>
      <p class="score">${result.overall_score}/100 <span style="font-size:18px;color:#666">(${result.grade})</span></p>
      <p>${result.summary}</p>
      ${result.strengths?.length ? `<h2>Strengths</h2><ul>${result.strengths.map((s: string) => `<li>${s}</li>`).join("")}</ul>` : ""}
      ${result.weaknesses?.length ? `<h2>Areas for Improvement</h2><ul>${result.weaknesses.map((w: string) => `<li>${w}</li>`).join("")}</ul>` : ""}
      ${result.detailed_feedback ? `<h2>Detailed Feedback</h2><p>${result.detailed_feedback}</p>` : ""}
      ${result.suggestions?.length ? `<h2>Suggestions</h2><ul>${result.suggestions.map((s: string) => `<li>${s}</li>`).join("")}</ul>` : ""}
      ${result.study_recommendations?.length ? `<h2>Study Recommendations</h2><ul>${result.study_recommendations.map((r: string) => `<li>${r}</li>`).join("")}</ul>` : ""}
      <div class="footer">Powered by Rydpen AI</div>
    </body></html>
  `);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 500);
}

export function exportAsPPTX(result: any, form: FormData) {
  // Generate a downloadable HTML presentation file
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${form.title}</title>
    <style>
      * { margin:0; padding:0; box-sizing:border-box; }
      body { font-family: Arial, sans-serif; }
      .slide { width:100vw; height:100vh; display:flex; flex-direction:column; justify-content:center; padding:80px; page-break-after:always; }
      .slide-1 { background:#1a1f36; color:white; text-align:center; }
      .slide-1 h1 { font-size:48px; margin-bottom:16px; }
      .slide-1 .score { font-size:72px; font-weight:bold; color:${result.overall_score >= 80 ? '#34d399' : '#fbbf24'}; }
      .slide-2, .slide-3 { background:#f8f9fa; color:#222; }
      .slide-2 h2, .slide-3 h2 { font-size:28px; margin-bottom:24px; color:#1a1f36; }
      li { font-size:18px; margin:8px 0; }
      .footer { position:fixed; bottom:20px; right:40px; font-size:11px; color:#999; }
    </style></head><body>
    <div class="slide slide-1">
      <h1>${form.title}</h1>
      <p style="font-size:18px;opacity:0.7">${[form.student_name, form.subject, form.grade_level].filter(Boolean).join(" · ")}</p>
      <div class="score" style="margin-top:24px">${result.overall_score}/100 (${result.grade})</div>
      <p style="margin-top:16px;font-size:16px;opacity:0.8">${result.summary}</p>
    </div>
    <div class="slide slide-2">
      <h2>Strengths & Areas for Improvement</h2>
      <div style="display:flex;gap:60px">
        <div><h3 style="color:#059669;margin-bottom:12px">Strengths</h3><ul>${(result.strengths || []).map((s: string) => `<li>${s}</li>`).join("")}</ul></div>
        <div><h3 style="color:#d97706;margin-bottom:12px">Improvements</h3><ul>${(result.weaknesses || []).map((w: string) => `<li>${w}</li>`).join("")}</ul></div>
      </div>
    </div>
    <div class="slide slide-3">
      <h2>Suggestions & Recommendations</h2>
      <ul>${[...(result.suggestions || []), ...(result.study_recommendations || [])].map((s: string) => `<li>${s}</li>`).join("")}</ul>
    </div>
    <div class="footer">Powered by Rydpen AI</div>
    </body></html>`;
  downloadFile(html, `${form.title.replace(/\s+/g, "_")}_report.html`, "text/html");
}

export function exportAsExcel(result: any, form: FormData) {
  const rows = [
    ["Grading Report", form.title],
    ["Student", form.student_name || ""],
    ["Subject", form.subject || ""],
    ["Grade Level", form.grade_level || ""],
    ["Score", `${result.overall_score}/100`],
    ["Grade", result.grade],
    ["Summary", result.summary],
    [""],
    ["Strengths"],
    ...(result.strengths || []).map((s: string) => ["", s]),
    [""],
    ["Areas for Improvement"],
    ...(result.weaknesses || []).map((w: string) => ["", w]),
    [""],
    ["Detailed Feedback", result.detailed_feedback || ""],
    [""],
    ["Suggestions"],
    ...(result.suggestions || []).map((s: string) => ["", s]),
    [""],
    ["Study Recommendations"],
    ...(result.study_recommendations || []).map((r: string) => ["", r]),
    [""],
    ["", "Powered by Rydpen AI"],
  ];

  const csvContent = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",")).join("\n");
  downloadFile("\uFEFF" + csvContent, `${form.title.replace(/\s+/g, "_")}_report.csv`, "text/csv;charset=utf-8");
}

export function shareToWhatsApp(result: any, form: FormData) {
  const text = `*GRADING REPORT*\n📝 ${form.title}\n${form.student_name ? `👤 ${form.student_name}` : ""}\n\n📊 *Score: ${result.overall_score}/100 (${result.grade})*\n\n${result.summary}\n\n✅ *Strengths:*\n${(result.strengths || []).map((s: string) => `• ${s}`).join("\n")}\n\n⚠️ *Areas for Improvement:*\n${(result.weaknesses || []).map((w: string) => `• ${w}`).join("\n")}\n\n💡 *Suggestions:*\n${(result.suggestions || []).map((s: string) => `• ${s}`).join("\n")}\n\n_Powered by Rydpen AI_`;
  const encoded = encodeURIComponent(text);
  window.open(`https://wa.me/?text=${encoded}`, "_blank");
}

function downloadFile(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
