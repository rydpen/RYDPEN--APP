-- Add criterion_breakdown column to grading_results table
ALTER TABLE grading_results ADD COLUMN criterion_breakdown jsonb;

-- Add index for better performance on the new column
CREATE INDEX idx_grading_results_criterion_breakdown ON grading_results USING gin(criterion_breakdown);
