import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { useEffect, useState } from "react"
import {
  Check,
  Search,
  ExternalLink,
  BookOpen,
  Sparkles,
  List,
  ChevronDown,
  ChevronRight,
  X,
} from "lucide-react"
import {
  fetchAllProblems,
  fetchTopics,
  fetchNeetCode150,
  fetchProblemSetPreference,
  updateProblemSetPreference,
  type Problem,
  type NeetCode150Response,
  type NeetCodeProblem,
  type ProblemSetPreference,
} from "@/api/problems"

const difficultyColors: Record<string, string> = {
  Easy: "text-[var(--syntax-success)] border-[var(--syntax-success)]/30 bg-[var(--syntax-success)]/10",
  Medium: "text-[var(--syntax-warning)] border-[var(--syntax-warning)]/30 bg-[var(--syntax-warning)]/10",
  Hard: "text-[var(--syntax-danger)] border-[var(--syntax-danger)]/30 bg-[var(--syntax-danger)]/10",
}

export default function ProblemSets() {
  const [activeTab, setActiveTab] = useState<"sets" | "browser">("sets")
  const [preference, setPreference] = useState<ProblemSetPreference | null>(null)
  const [neetcode, setNeetcode] = useState<NeetCode150Response | null>(null)
  const [allProblems, setAllProblems] = useState<Problem[]>([])
  const [topics, setTopics] = useState<string[]>([])
  const [selectedTopics, setSelectedTopics] = useState<string[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [loadingProblems, setLoadingProblems] = useState(false)
  const [saving, setSaving] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalProblems, setTotalProblems] = useState(0)

  const [filterDifficulty, setFilterDifficulty] = useState<string>("all")
  const [filterTopic, setFilterTopic] = useState<string>("all")

  useEffect(() => {
    loadInitialData()
  }, [])

  async function loadInitialData() {
    setLoading(true)
    try {
      const [pref, topicsData] = await Promise.all([
        fetchProblemSetPreference(),
        fetchTopics(),
      ])
      setPreference(pref)
      setTopics(topicsData.topics || [])
      if (pref.topics) {
        setSelectedTopics(pref.topics)
      }
    } catch (err) {
      console.error("Failed to load initial data:", err)
    } finally {
      setLoading(false)
    }
  }

  async function loadNeetCode() {
    if (!neetcode) {
      try {
        const data = await fetchNeetCode150()
        setNeetcode(data)
        const firstCategory = Object.keys(data.categories)[0]
        if (firstCategory) {
          setExpandedCategories(new Set([firstCategory]))
        }
      } catch (err) {
        console.error("Failed to load NeetCode 150:", err)
      }
    }
  }

  async function loadProblems(pageNum = 1, resetFilters = false) {
    setLoadingProblems(true)
    try {
      const difficulty = resetFilters
        ? undefined
        : filterDifficulty !== "all"
          ? filterDifficulty
          : undefined
      const topic = resetFilters
        ? undefined
        : filterTopic !== "all"
          ? filterTopic
          : undefined
      const data = await fetchAllProblems(pageNum, 50, difficulty, topic, search || undefined)
      setAllProblems(data.problems)
      setTotalPages(data.pages)
      setTotalProblems(data.total)
      setPage(pageNum)
    } catch (err) {
      console.error("Failed to load problems:", err)
    } finally {
      setLoadingProblems(false)
    }
  }

  async function selectSet(type: "default" | "sheet" | "topics", value?: string) {
    setSaving(true)
    try {
      if (type === "topics") {
        await updateProblemSetPreference({ type, topics: selectedTopics })
      } else if (type === "sheet") {
        await updateProblemSetPreference({ type, sheet: value || "neetcode150" })
      } else {
        await updateProblemSetPreference({ type })
      }
      const pref = await fetchProblemSetPreference()
      setPreference(pref)
      toast.success(
        `Problem set updated to ${
          type === "default"
            ? "Default"
            : type === "sheet"
              ? "NeetCode 150"
              : "Custom Topics"
        }`,
      )
    } catch {
      toast.error("Failed to update problem set preference")
    } finally {
      setSaving(false)
    }
  }

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories)
    if (newExpanded.has(category)) {
      newExpanded.delete(category)
    } else {
      newExpanded.add(category)
    }
    setExpandedCategories(newExpanded)
  }

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic],
    )
  }

  const clearFilters = () => {
    setFilterDifficulty("all")
    setFilterTopic("all")
    setSearch("")
    loadProblems(1, true)
  }

  const hasActiveFilters = filterDifficulty !== "all" || filterTopic !== "all" || search !== ""

  return (
    <SidebarProvider>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col p-4 md:p-6">
          <div className="max-w-6xl mx-auto w-full space-y-6">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-foreground">
                Problem Sets
              </h1>
              <p className="text-sm text-muted-foreground mt-0.5">
                Choose your daily problem source from curated lists or custom topics.
              </p>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-6 border-b border-border">
              <button
                type="button"
                onClick={() => setActiveTab("sets")}
                className={`pb-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                  activeTab === "sets"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sparkles className="size-3.5" />
                Problem Sets
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("browser")
                  if (allProblems.length === 0) loadProblems()
                }}
                className={`pb-2.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                  activeTab === "browser"
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                <List className="size-3.5" />
                Browse All
              </button>
            </div>

            {loading ? (
              <div className="grid gap-4 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-36 rounded-md" />
                ))}
              </div>
            ) : activeTab === "sets" ? (
              <div className="space-y-6">
                {/* Problem Set Selector */}
                <div className="grid gap-4 md:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => selectSet("default")}
                    className={`text-left p-5 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                      preference?.type === "default"
                        ? "border-primary bg-accent/50"
                        : "border-border bg-card hover:bg-accent/30"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold flex items-center gap-2">
                          <BookOpen className="size-4 text-primary" />
                          Default
                        </span>
                        {preference?.type === "default" && (
                          <span className="font-mono text-[10px] uppercase tracking-wider text-primary flex items-center gap-1">
                            <Check className="size-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Random problems from all LeetCode questions, one per difficulty level.
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      3,000+ problems
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      selectSet("sheet", "neetcode150")
                      loadNeetCode()
                    }}
                    className={`text-left p-5 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                      preference?.type === "sheet" && preference?.sheet === "neetcode150"
                        ? "border-primary bg-accent/50"
                        : "border-border bg-card hover:bg-accent/30"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold flex items-center gap-2">
                          <Sparkles className="size-4 text-[var(--syntax-warning)]" />
                          NeetCode 150
                        </span>
                        {preference?.type === "sheet" && preference?.sheet === "neetcode150" && (
                          <span className="font-mono text-[10px] uppercase tracking-wider text-primary flex items-center gap-1">
                            <Check className="size-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Curated list of 150 essential interview problems by{" "}
                        <a
                          href="https://neetcode.io/"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="underline underline-offset-4 hover:text-foreground"
                        >
                          NeetCode
                        </a>
                        .
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      150 curated problems
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (selectedTopics.length > 0) {
                        selectSet("topics")
                      } else {
                        toast.info("Select topics below first")
                      }
                    }}
                    className={`text-left p-5 rounded-md border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                      preference?.type === "topics"
                        ? "border-primary bg-accent/50"
                        : "border-border bg-card hover:bg-accent/30"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold flex items-center gap-2">
                          <List className="size-4 text-[var(--syntax-info)]" />
                          Custom Topics
                        </span>
                        {preference?.type === "topics" && (
                          <span className="font-mono text-[10px] uppercase tracking-wider text-primary flex items-center gap-1">
                            <Check className="size-3" /> Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        Practice problems from specific topics you choose below.
                      </p>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {selectedTopics.length > 0
                        ? `${selectedTopics.length} topics selected`
                        : "No topics selected"}
                    </span>
                  </button>
                </div>

                {/* Topic Selector */}
                <section className="border border-border rounded-md bg-card">
                  <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                        Topic Interests
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Refine your daily challenge by selecting topics you want to master.
                      </p>
                    </div>
                    {selectedTopics.length > 0 && preference?.type !== "topics" && (
                      <Button
                        size="sm"
                        className="h-8 px-3 text-xs font-medium rounded-sm cursor-pointer"
                        onClick={() => selectSet("topics")}
                        disabled={saving}
                      >
                        Activate Selection
                      </Button>
                    )}
                  </div>

                  <div className="p-5 flex flex-wrap gap-1.5">
                    {topics.map((topic) => {
                      const active = selectedTopics.includes(topic)
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => toggleTopic(topic)}
                          className={`px-2.5 py-1 rounded-sm border text-xs transition-colors cursor-pointer inline-flex items-center gap-1 ${
                            active
                              ? "bg-primary text-primary-foreground border-primary font-medium"
                              : "bg-background text-muted-foreground border-border hover:text-foreground"
                          }`}
                        >
                          {active && <Check className="size-3" />}
                          {topic}
                        </button>
                      )
                    })}
                  </div>
                </section>

                {/* NeetCode 150 Preview */}
                {preference?.type === "sheet" && preference?.sheet === "neetcode150" && neetcode && (
                  <section className="border border-border rounded-md bg-card overflow-hidden">
                    <div className="px-5 py-4 border-b border-border space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-sm font-semibold text-foreground">
                            NeetCode 150 Roadmap
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Category progress across curated interview patterns
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <div className="text-sm font-semibold tabular-nums text-[var(--syntax-success)]">
                            {neetcode.stats.completed} / {neetcode.stats.total}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {neetcode.stats.percentage}% complete
                          </div>
                        </div>
                      </div>
                      <div className="w-full h-1 bg-muted overflow-hidden">
                        <div
                          className="h-full bg-[var(--syntax-success)] transition-all duration-300"
                          style={{ width: `${neetcode.stats.percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="max-h-[480px] overflow-y-auto divide-y divide-border">
                      {(Object.entries(neetcode.categories) as [string, NeetCodeProblem[]][]).map(
                        ([category, problems]) => (
                          <div key={category}>
                            <button
                              type="button"
                              onClick={() => toggleCategory(category)}
                              className="w-full flex items-center justify-between px-5 py-3 hover:bg-accent/30 transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-2.5">
                                {expandedCategories.has(category) ? (
                                  <ChevronDown className="size-3.5 text-primary" />
                                ) : (
                                  <ChevronRight className="size-3.5 text-muted-foreground" />
                                )}
                                <span className="text-sm font-medium text-foreground">
                                  {category}
                                </span>
                                <span className="font-mono text-[11px] text-muted-foreground">
                                  ({problems.length})
                                </span>
                              </div>
                              <span className="font-mono text-xs tabular-nums text-muted-foreground">
                                {problems.filter((p) => p.completed).length} / {problems.length}
                              </span>
                            </button>

                            {expandedCategories.has(category) && (
                              <div className="bg-background/50 border-t border-border divide-y divide-border/60">
                                {problems.map((problem) => (
                                  <a
                                    key={problem.slug}
                                    href={problem.leetcode_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center justify-between py-2.5 px-10 hover:bg-accent/30 transition-colors"
                                  >
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span
                                        className={`size-4 rounded-sm border flex items-center justify-center shrink-0 ${
                                          problem.completed
                                            ? "border-[var(--syntax-success)]/40 bg-[var(--syntax-success)]/15 text-[var(--syntax-success)]"
                                            : "border-border text-transparent"
                                        }`}
                                      >
                                        <Check className="size-2.5" strokeWidth={3} />
                                      </span>
                                      <span
                                        className={`text-xs truncate ${
                                          problem.completed
                                            ? "text-muted-foreground"
                                            : "text-foreground font-medium"
                                        }`}
                                      >
                                        {problem.title}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2.5 shrink-0">
                                      <span
                                        className={`font-mono text-[10px] uppercase px-1.5 py-0.5 rounded-sm border ${
                                          difficultyColors[problem.difficulty] || ""
                                        }`}
                                      >
                                        {problem.difficulty}
                                      </span>
                                      <ExternalLink className="size-3 text-muted-foreground" />
                                    </div>
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        ),
                      )}
                    </div>
                  </section>
                )}
              </div>
            ) : (
              /* Problem Browser Tab */
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[220px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground size-3.5" />
                    <Input
                      placeholder="Find problems by title..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && loadProblems(1)}
                      className="pl-9 h-9 text-sm bg-card"
                    />
                  </div>

                  <Select value={filterDifficulty} onValueChange={(val) => setFilterDifficulty(val)}>
                    <SelectTrigger className="w-[130px] h-9 text-xs bg-card">
                      <SelectValue placeholder="Difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={filterTopic} onValueChange={(val) => setFilterTopic(val)}>
                    <SelectTrigger className="w-[170px] h-9 text-xs bg-card">
                      <SelectValue placeholder="All Topics" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {topics.slice(0, 40).map((topic) => (
                        <SelectItem key={topic} value={topic}>
                          {topic}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button
                    onClick={() => loadProblems(1)}
                    size="sm"
                    className="h-9 px-4 text-xs font-medium rounded-sm cursor-pointer"
                  >
                    Filter
                  </Button>

                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={clearFilters}
                      className="h-9 w-9 text-muted-foreground hover:text-foreground"
                      title="Clear Filters"
                    >
                      <X className="size-4" />
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
                  <span>
                    {loadingProblems
                      ? "FETCHING..."
                      : `${totalProblems.toLocaleString()} MATCHES`}
                  </span>
                  {hasActiveFilters && (
                    <span className="text-primary uppercase">Filter Active</span>
                  )}
                </div>

                {loadingProblems ? (
                  <div className="space-y-2">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <Skeleton key={i} className="h-12 rounded-sm" />
                    ))}
                  </div>
                ) : allProblems.length === 0 ? (
                  <div className="border border-dashed border-border rounded-md bg-card py-16 text-center space-y-3">
                    <p className="text-sm font-medium text-foreground">No matches found</p>
                    <p className="text-xs text-muted-foreground">
                      No challenges match the current search or filter parameters.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearFilters}
                      className="h-8 text-xs rounded-sm"
                    >
                      Reset filters
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="border border-border rounded-md overflow-hidden bg-card">
                      <Table>
                        <TableHeader className="bg-muted/40">
                          <TableRow className="border-b-border hover:bg-transparent">
                            <TableHead className="w-[70px] text-[11px] uppercase tracking-wider text-muted-foreground px-4 text-center">
                              Done
                            </TableHead>
                            <TableHead className="w-[70px] text-[11px] uppercase tracking-wider text-muted-foreground px-3">
                              ID
                            </TableHead>
                            <TableHead className="text-[11px] uppercase tracking-wider text-muted-foreground px-3">
                              Problem
                            </TableHead>
                            <TableHead className="w-[110px] text-[11px] uppercase tracking-wider text-muted-foreground px-3">
                              Tier
                            </TableHead>
                            <TableHead className="hidden lg:table-cell text-[11px] uppercase tracking-wider text-muted-foreground px-3">
                              Topics
                            </TableHead>
                            <TableHead className="w-[60px] text-[11px] uppercase tracking-wider text-muted-foreground px-4 text-right">
                              Link
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {allProblems.map((problem) => (
                            <TableRow
                              key={problem.id}
                              className="hover:bg-accent/30 border-b-border last:border-0"
                            >
                              <TableCell className="px-4 text-center">
                                {problem.completed ? (
                                  <span className="inline-flex size-5 items-center justify-center rounded-sm bg-[var(--syntax-success)]/15 text-[var(--syntax-success)]">
                                    <Check className="size-3" strokeWidth={3} />
                                  </span>
                                ) : (
                                  <span className="font-mono text-xs text-muted-foreground">·</span>
                                )}
                              </TableCell>
                              <TableCell className="font-mono text-xs text-muted-foreground px-3 tabular-nums">
                                {problem.id}
                              </TableCell>
                              <TableCell className="px-3 py-2.5">
                                <div className="text-sm font-medium text-foreground">
                                  {problem.title}
                                </div>
                                <div className="font-mono text-[11px] text-muted-foreground">
                                  {problem.slug}
                                </div>
                              </TableCell>
                              <TableCell className="px-3">
                                <span
                                  className={`font-mono text-[10px] uppercase px-1.5 py-0.5 rounded-sm border ${
                                    difficultyColors[problem.difficulty] || ""
                                  }`}
                                >
                                  {problem.difficulty}
                                </span>
                              </TableCell>
                              <TableCell className="hidden lg:table-cell px-3">
                                <div className="flex flex-wrap gap-1 max-w-[260px]">
                                  {problem.topics ? (
                                    problem.topics
                                      .split(", ")
                                      .slice(0, 3)
                                      .map((topic: string, i: number) => (
                                        <span
                                          key={i}
                                          className="text-[11px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm"
                                        >
                                          {topic}
                                        </span>
                                      ))
                                  ) : (
                                    <span className="font-mono text-[11px] text-muted-foreground">
                                      —
                                    </span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="px-4 text-right">
                                <a
                                  href={`https://leetcode.com/problems/${problem.slug}/`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Launch on LeetCode"
                                  className="inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                                >
                                  <ExternalLink className="size-3.5" />
                                </a>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between pt-2">
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          Page {page} of {totalPages}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 text-xs rounded-sm cursor-pointer"
                            disabled={page === 1 || loadingProblems}
                            onClick={() => {
                              window.scrollTo({ top: 0, behavior: "smooth" })
                              loadProblems(page - 1)
                            }}
                          >
                            Prev
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-8 px-3 text-xs rounded-sm cursor-pointer"
                            disabled={page === totalPages || loadingProblems}
                            onClick={() => {
                              window.scrollTo({ top: 0, behavior: "smooth" })
                              loadProblems(page + 1)
                            }}
                          >
                            Next
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
