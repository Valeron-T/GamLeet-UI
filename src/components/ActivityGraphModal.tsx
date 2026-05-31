import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog"
import { Button } from "./ui/button"
import { IconArrowLeft, IconArrowRight, IconCalendar, IconCopy, IconDownload, IconRefresh, IconSparkles } from "@tabler/icons-react"
import { toBlob, toPng } from "html-to-image"
import { fetchUserActivity, ActivityGraphResponse } from "@/api/stats"
import { useStats } from "@/contexts/StatsContext"
import { toast } from "sonner"
import { eachDayOfInterval, endOfMonth, format, getDay, isSameMonth, startOfMonth, subMonths } from "date-fns"

type MonthCell = {
    date?: string
    dayOfMonth?: number
    count: number
    level: 0 | 1 | 2 | 3 | 4
    blank?: boolean
}

function countToLevel(count: number): 0 | 1 | 2 | 3 | 4 {
    if (count <= 0) return 0
    if (count <= 1) return 1
    if (count <= 3) return 2
    if (count <= 6) return 3
    return 4
}

function getCellStyles(level: MonthCell["level"]) {
    switch (level) {
        case 1:
            return "border-emerald-500/15 bg-emerald-950/40 text-emerald-100"
        case 2:
            return "border-emerald-400/25 bg-emerald-900/50 text-emerald-50 shadow-[0_0_16px_rgba(16,185,129,0.12)]"
        case 3:
            return "border-emerald-300/35 bg-emerald-700/70 text-white shadow-[0_0_20px_rgba(16,185,129,0.2)]"
        case 4:
            return "border-lime-200/50 bg-gradient-to-br from-emerald-400 to-lime-300 text-slate-950 shadow-[0_0_28px_rgba(163,230,53,0.28)]"
        default:
            return "border-white/8 bg-slate-950/90 text-white/55"
    }
}

export function ActivityGraphModal({
    isOpen,
    onClose
}: {
    isOpen: boolean
    onClose: () => void
}) {
    const [isLoading, setIsLoading] = useState(true)
    const [isDownloading, setIsDownloading] = useState(false)
    const [isCopying, setIsCopying] = useState(false)
    const [data, setData] = useState<ActivityGraphResponse | null>(null)
    const [selectedDate, setSelectedDate] = useState<Date>(new Date())
    const posterRef = useRef<HTMLDivElement>(null)
    const { stats } = useStats()

    const loadData = useCallback(async (month: string) => {
        setIsLoading(true)
        try {
            const activity = await fetchUserActivity(month)
            setData(activity)
        } catch (e) {
            toast.error("Failed to load activity data")
            console.error(e)
            onClose()
        } finally {
            setIsLoading(false)
        }
    }, [onClose])

    useEffect(() => {
        if (isOpen) {
            void loadData(format(selectedDate, "yyyy-MM"))
        }
    }, [isOpen, loadData, selectedDate])

    const handleDownload = async () => {
        if (!posterRef.current) return

        setIsDownloading(true)
        try {
            await new Promise(resolve => setTimeout(resolve, 150))

            const dataUrl = await toPng(posterRef.current, {
                cacheBust: true,
                backgroundColor: "#050816",
                pixelRatio: 2,
                style: {
                    margin: "0",
                    transform: "none",
                }
            })

            const link = document.createElement("a")
            link.download = `gamleet-monthly-progress-${format(selectedDate, "yyyy-MM")}.png`
            link.href = dataUrl
            link.click()
            toast.success("Poster exported successfully")
        } catch (err) {
            toast.error("Failed to generate image")
            console.error(err)
        } finally {
            setIsDownloading(false)
        }
    }

    const handleCopy = async () => {
        if (!posterRef.current) return

        setIsCopying(true)
        try {
            await new Promise(resolve => setTimeout(resolve, 150))

            const blob = await toBlob(posterRef.current, {
                cacheBust: true,
                backgroundColor: "#050816",
                pixelRatio: 2,
                style: {
                    margin: "0",
                    transform: "none",
                }
            })

            if (blob) {
                await navigator.clipboard.write([
                    new ClipboardItem({
                        "image/png": blob
                    })
                ])
                toast.success("Poster copied to clipboard")
            } else {
                throw new Error("Failed to generate image blob")
            }
        } catch (err) {
            toast.error("Failed to copy image to clipboard")
            console.error(err)
        } finally {
            setIsCopying(false)
        }
    }

    const monthStart = useMemo(() => startOfMonth(selectedDate), [selectedDate])
    const monthEnd = useMemo(() => endOfMonth(selectedDate), [selectedDate])
    const monthDays = useMemo(() => eachDayOfInterval({ start: monthStart, end: monthEnd }), [monthStart, monthEnd])

    const activityByDate = useMemo(() => {
        const map = new Map<string, number>()
        for (const item of data?.activity || []) {
            map.set(item.date, item.count)
        }
        return map
    }, [data])

    const calendarCells = useMemo<MonthCell[]>(() => {
        const leadingBlanks = (getDay(monthStart) + 6) % 7 // Monday-first calendar
        const cells: MonthCell[] = []

        for (let i = 0; i < leadingBlanks; i += 1) {
            cells.push({ count: 0, level: 0, blank: true })
        }

        for (const day of monthDays) {
            const dateKey = format(day, "yyyy-MM-dd")
            const count = activityByDate.get(dateKey) || 0
            cells.push({
                date: dateKey,
                dayOfMonth: day.getDate(),
                count,
                level: countToLevel(count),
            })
        }

        while (cells.length % 7 !== 0) {
            cells.push({ count: 0, level: 0, blank: true })
        }

        return cells
    }, [activityByDate, monthDays, monthStart])

    const monthSummary = useMemo(() => {
        const days = calendarCells.filter(cell => !cell.blank)
        const total = days.reduce((sum, cell) => sum + cell.count, 0)
        const activeDays = days.filter(cell => cell.count > 0).length
        const bestDay = days.reduce(
            (best, cell) => (cell.count > (best?.count || 0) ? cell : best),
            null as MonthCell | null
        )
        const average = activeDays > 0 ? total / activeDays : 0

        let currentRun = 0
        let bestRun = 0
        for (const cell of days) {
            if (cell.count > 0) {
                currentRun += 1
                bestRun = Math.max(bestRun, currentRun)
            } else {
                currentRun = 0
            }
        }

        return {
            total,
            activeDays,
            bestDay,
            average,
            bestRun,
        }
    }, [calendarCells])

    const isCurrentMonth = isSameMonth(selectedDate, new Date())

    const solvedThisMonthLabel = monthSummary.total.toLocaleString()
    const totalSolvedLabel = (data?.total_solved || stats?.problems_solved || 0).toLocaleString()
    const activeDaysLabel = monthSummary.activeDays.toString()
    const averageLabel = monthSummary.average > 0 ? monthSummary.average.toFixed(1) : "0"
    const bestDayLabel = monthSummary.bestDay?.count ? `${monthSummary.bestDay.count}` : "0"

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="w-[min(96vw,880px)] sm:max-w-[880px] max-h-[88vh] overflow-y-auto overflow-x-hidden bg-zinc-950 text-white border-white/10">
                <DialogHeader className="pb-2">
                    <DialogTitle className="text-xl md:text-2xl font-black tracking-tight">Share Progress</DialogTitle>
                    <DialogDescription className="text-zinc-400">
                        Export a polished monthly progress poster from your LeetCode sync. Because apparently discipline needs branding.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-col gap-4 pb-2">
                    {isLoading ? (
                        <div className="py-24 flex flex-col items-center justify-center space-y-4">
                            <IconRefresh className="animate-spin text-emerald-400 w-8 h-8" />
                            <p className="text-sm text-zinc-400">Loading your activity...</p>
                        </div>
                    ) : (
                        <>
                            <div
                                ref={posterRef}
                                className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-[#050816] p-4 md:p-6 shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
                            >
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.22),_transparent_36%),radial-gradient(circle_at_top_right,_rgba(34,197,94,0.15),_transparent_30%),radial-gradient(circle_at_bottom,_rgba(20,184,166,0.12),_transparent_35%)]" />
                                <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:44px_44px]" />
                                <div className="relative z-10 flex flex-col gap-6">
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                                        <div className="space-y-3">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.3em] text-emerald-200">
                                                    <IconSparkles size={14} />
                                                    LeetCode Sync
                                                </span>
                                                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.28em] text-white/60">
                                                    <IconCalendar size={14} />
                                                    {format(selectedDate, "MMMM yyyy")}
                                                </span>
                                            </div>
                                            <div>
                                                <h2 className="text-2xl md:text-3xl font-black tracking-tight bg-gradient-to-r from-emerald-300 via-green-400 to-lime-300 bg-clip-text text-transparent">
                                                    GamLeet Monthly Progress
                                                </h2>
                                                <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                                                    A clean snapshot of your solved problems, streak pressure, and the part where LeetCode quietly judges you.
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setSelectedDate(subMonths(selectedDate, 1))}
                                                className="h-9 w-9 p-0 text-zinc-300 hover:bg-white/10 hover:text-white"
                                            >
                                                <IconArrowLeft size={18} />
                                            </Button>
                                            <div className="min-w-[180px] px-4 text-center">
                                                <div className="text-[11px] uppercase tracking-[0.3em] text-zinc-500">Selected month</div>
                                                <div className="mt-1 text-sm font-semibold text-white">{format(selectedDate, "MMMM yyyy")}</div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => {
                                                    const next = new Date(selectedDate)
                                                    next.setMonth(next.getMonth() + 1)
                                                    if (next <= new Date()) {
                                                        setSelectedDate(next)
                                                    }
                                                }}
                                                disabled={isCurrentMonth}
                                                className="h-9 w-9 p-0 text-zinc-300 hover:bg-white/10 hover:text-white disabled:opacity-30"
                                            >
                                                <IconArrowRight size={18} />
                                            </Button>
                                        </div>
                                    </div>

                                    <div className="grid gap-3 md:grid-cols-4">
                                        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                                            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-emerald-200/80">Submissions this month</div>
                                            <div className="mt-2 text-4xl font-black tracking-tight text-white">{solvedThisMonthLabel}</div>
                                            <div className="mt-1 text-xs text-zinc-400">Monthly LeetCode submission total</div>
                                        </div>
                                        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                                            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-white/55">Lifetime solved</div>
                                            <div className="mt-2 text-4xl font-black tracking-tight text-white">{totalSolvedLabel}</div>
                                            <div className="mt-1 text-xs text-zinc-400">All synced completions</div>
                                        </div>
                                        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                                            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-amber-200/90">Current streak</div>
                                            <div className="mt-2 text-4xl font-black tracking-tight text-white">{stats?.current_streak || 0}</div>
                                            <div className="mt-1 text-xs text-zinc-400">LeetCode consistency run</div>
                                        </div>
                                        <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                                            <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-lime-200/90">Activity snapshot</div>
                                            <div className="mt-2 flex items-baseline gap-2">
                                                <span className="text-4xl font-black tracking-tight text-white">{activeDaysLabel}</span>
                                                <span className="text-sm text-zinc-400">active days</span>
                                            </div>
                                            <div className="mt-1 text-xs text-zinc-400">Best day: {bestDayLabel} solved • Avg: {averageLabel}/active day • Longest run: {monthSummary.bestRun} days</div>
                                        </div>
                                    </div>

                                    <div className="w-full">
                                        <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
                                            <div className="flex items-center justify-between gap-3">
                                                <div>
                                                    <div className="text-[11px] font-bold uppercase tracking-[0.3em] text-zinc-500">Monthly submission heatmap</div>
                                                    <div className="mt-1 text-lg font-bold text-white">{format(selectedDate, "MMMM yyyy")}</div>
                                                </div>
                                                <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                                                        <span className="size-2 rounded-full bg-slate-700" />
                                                        idle
                                                    </span>
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                                                        <span className="size-2 rounded-full bg-emerald-800" />
                                                        warm
                                                    </span>
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1">
                                                        <span className="size-2 rounded-full bg-emerald-500" />
                                                        hot
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-5 grid grid-cols-7 gap-2 text-center text-xs font-black uppercase tracking-[0.24em] text-zinc-500">
                                                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => (
                                                    <div key={day} className="pb-1">{day}</div>
                                                ))}
                                            </div>

                                            <div className="mt-2 grid grid-cols-7 gap-2">
                                                {calendarCells.map((cell, index) => {
                                                    if (cell.blank) {
                                                        return (
                                                            <div
                                                                key={`blank-${index}`}
                                                                className="aspect-square rounded-2xl border border-dashed border-white/5 bg-white/[0.03]"
                                                            />
                                                        )
                                                    }

                                                    return (
                                                        <div
                                                            key={cell.date}
                                                            className={`group relative aspect-square overflow-hidden rounded-2xl border transition-transform duration-200 hover:-translate-y-0.5 ${getCellStyles(cell.level)}`}
                                                        >
                                                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.12),_transparent_48%)]" />
                                                            <div className="relative z-10 flex h-full flex-col justify-between p-2">
                                                                <span className={`text-xs md:text-sm font-black ${cell.level === 4 ? "text-slate-950/90" : "text-white/65"}`}>
                                                                    {cell.dayOfMonth}
                                                                </span>
                                                                <div className="flex items-end justify-between gap-1">
                                                                    <span className={`text-[9px] md:text-[10px] font-bold uppercase tracking-[0.22em] ${cell.level === 4 ? "text-slate-950/70" : "text-white/45"}`}>
                                                                        solved
                                                                    </span>
                                                                    <span className="text-sm md:text-base font-black tabular-nums">{cell.count}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2 border-t border-white/10 pt-4 text-[11px] uppercase tracking-[0.32em] text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="flex items-center gap-2">
                                            <span>GamLeet</span>
                                            <span className="text-zinc-700">•</span>
                                            <span className="text-emerald-400 font-bold lowercase tracking-normal">github.com/Valeron-T/GamLeet</span>
                                        </div>
                                        <div>Generated {format(new Date(), "MMM dd, yyyy")}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
                                <Button
                                    onClick={handleCopy}
                                    disabled={isCopying || isDownloading}
                                    variant="outline"
                                    className="border-white/10 hover:bg-white/5 text-white font-bold uppercase tracking-wider transition-all"
                                >
                                    {isCopying ? (
                                        <IconRefresh size={18} className="mr-2 animate-spin" />
                                    ) : (
                                        <IconCopy size={18} className="mr-2" />
                                    )}
                                    {isCopying ? "Copying" : "Copy Image"}
                                </Button>
                                <Button
                                    onClick={handleDownload}
                                    disabled={isDownloading || isCopying}
                                    className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold uppercase tracking-wider shadow-[0_0_18px_rgba(16,185,129,0.28)] transition-all"
                                >
                                    {isDownloading ? (
                                        <IconRefresh size={18} className="mr-2 animate-spin" />
                                    ) : (
                                        <IconDownload size={18} className="mr-2" />
                                    )}
                                    {isDownloading ? "Generating" : "Download Poster"}
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
