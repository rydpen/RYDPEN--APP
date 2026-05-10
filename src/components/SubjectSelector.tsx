import { motion, AnimatePresence } from "framer-motion";
import { Calculator, FlaskConical, PenLine, ClipboardCheck, FileSpreadsheet, Atom } from "lucide-react";

export type Subject = {
  id: string;
  label: string;
  word: string;
  icon: typeof Calculator;
  rubric: string;
  sample: string;
};

export const SUBJECTS: Subject[] = [
  {
    id: "math",
    label: "Math",
    word: "math.",
    icon: Calculator,
    rubric: "Grade out of 10. Show working, mark each step, and check the final answer.",
    sample: "Solve: 3x + 7 = 22.\n\nx = 22 - 7 = 15\nx = 15 / 3 = 5",
  },
  {
    id: "lab",
    label: "Lab reports",
    word: "lab reports.",
    icon: FlaskConical,
    rubric: "Grade out of 10. Look for hypothesis, method, observations, and a clear conclusion.",
    sample: "Aim: To test how light affects plant growth.\nMethod: Placed two beans, one in light, one in dark, watered daily.\nResult: Bean in light grew taller.\nConclusion: Plants need light to grow.",
  },
  {
    id: "writing",
    label: "Writing",
    word: "writing.",
    icon: PenLine,
    rubric: "Grade out of 10. Check for clarity, grammar, structure, and argument strength.",
    sample: "Education is the key to a better future. When children go to school they learn many things which help them in life. Therefore everyone should be in school.",
  },
  {
    id: "tests",
    label: "Tests / CATs",
    word: "tests.",
    icon: ClipboardCheck,
    rubric: "Grade out of 10. Mark factual accuracy and award partial credit for reasoning.",
    sample: "Q: Name three states of matter.\nA: Solid, liquid and gas. Solids have a fixed shape, liquids take the shape of the container, and gases fill the whole space.",
  },
  {
    id: "worksheets",
    label: "Worksheets",
    word: "worksheets.",
    icon: FileSpreadsheet,
    rubric: "Grade each question out of equal weight. Be brief and constructive.",
    sample: "1. 2 + 3 = 5\n2. 7 - 4 = 3\n3. 6 x 2 = 14\n4. 9 / 3 = 3",
  },
  {
    id: "sciences",
    label: "Sciences",
    word: "sciences.",
    icon: Atom,
    rubric: "Grade out of 10. Reward correct concepts, terminology, and worked reasoning.",
    sample: "Photosynthesis is the process where plants use sunlight, water and carbon dioxide to make food (glucose) and release oxygen.",
  },
];

interface Props {
  value: string | null;
  onChange: (id: string) => void;
}

const SubjectSelector = ({ value, onChange }: Props) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.55 }}
      className="flex flex-wrap items-center justify-center gap-2 mb-6 sm:mb-8 max-w-xl"
    >
      <span className="text-[11px] uppercase tracking-wider text-muted-foreground/80 mr-1">
        I grade:
      </span>
      <AnimatePresence initial={false}>
        {SUBJECTS.map((s, i) => {
          const Icon = s.icon;
          const active = value === s.id;
          return (
            <motion.button
              key={s.id}
              layout
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25, delay: 0.05 * i }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onChange(s.id)}
              className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                active
                  ? "bg-primary text-primary-foreground border-primary shadow-md"
                  : "glass border-border/60 text-foreground/85 hover:text-foreground hover:border-border"
              }`}
            >
              <Icon size={12} />
              {s.label}
              {active && (
                <motion.span
                  layoutId="subject-pill-glow"
                  className="absolute inset-0 rounded-full ring-2 ring-primary/40"
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                />
              )}
            </motion.button>
          );
        })}
      </AnimatePresence>
    </motion.div>
  );
};

export default SubjectSelector;