export interface GradingRow {
  id: string;
  overall_score: number | null;
  grade: string | null;
  created_at: string;
  assignments: {
    title: string;
    subject: string | null;
    student_name: string | null;
    grade_level: string | null;
  } | null;
}
