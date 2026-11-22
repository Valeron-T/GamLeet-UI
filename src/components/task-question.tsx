import { CheckCircle2, Circle, Clock, ArrowUpRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { RiCopperCoinFill } from "react-icons/ri"
import { TagScroller } from "./tag-scroller"

interface TaskQuestionProps {
  title: string
  slug: string
  tags?: string[]
  state: "unattempted" | "attempted" | "completed"
  difficulty: "easy" | "med" | "hard"
}

const icons = {
  unattempted: <Circle className="size-4 text-muted-foreground" />,
  attempted: <Clock className="size-4 text-[var(--syntax-warning)]" />,
  completed: <CheckCircle2 className="size-4 text-[var(--syntax-success)]" />,
}

const difficultyMeta = {
  easy: { label: "EASY", color: "text-[var(--syntax-success)]" },
  med: { label: "MED", color: "text-[var(--syntax-warning)]" },
  hard: { label: "HARD", color: "text-[var(--syntax-danger)]" },
}

const difficultyReward = {
  easy: 10,
  med: 25,
  hard: 50,
}

const difficultyXP = {
  easy: 50,
  med: 100,
  hard: 200,
}

function TaskQuestion({
  title,
  tags = [],
  state,
  slug,
  difficulty = "easy",
}: TaskQuestionProps) {
  const isCompleted = state === "completed"
  const meta = difficultyMeta[difficulty]

  return (
    <div
      className={`grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 border-b border-border last:border-b-0 transition-opacity ${
        isCompleted ? "opacity-55" : "hover:bg-accent/40"
      }`}
    >
      <div className="flex items-center gap-3 min-w-[78px]">
        {icons[state]}
        <span className={`font-mono text-[11px] font-semibold tracking-wider ${meta.color}`}>
          {meta.label}
        </span>
      </div>

      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground truncate">{title}</div>
        {tags.length > 0 && (
          <div className="mt-1">
            <TagScroller tags={tags} />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-3 font-mono text-[11px] tabular-nums text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <RiCopperCoinFill className="size-3 text-[var(--syntax-warning)]" />
            {difficultyReward[difficulty]}
          </span>
          <span className="text-[var(--syntax-info)]">+{difficultyXP[difficulty]} XP</span>
        </div>

        {isCompleted ? (
          <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[var(--syntax-success)] px-2.5 py-1 border border-[var(--syntax-success)]/30 rounded-sm">
            Cleared
          </span>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-3 text-xs font-medium rounded-sm border-border hover:border-foreground/40 cursor-pointer"
            onClick={() => window.open(`https://leetcode.com/problems/${slug}`, "_blank")}
          >
            Solve
            <ArrowUpRight className="size-3.5 ml-1 text-muted-foreground" />
          </Button>
        )}
      </div>
    </div>
  )
}

export default TaskQuestion
