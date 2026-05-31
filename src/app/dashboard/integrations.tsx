import { AppSidebar } from "@/components/app-sidebar.tsx"
import { SiteHeader } from "@/components/site-header.tsx"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar.tsx"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Separator } from "@/components/ui/separator"
import { IconMail, IconBrandDiscord, IconBrandSlack, IconBrandWhatsapp, IconPlug, IconSettings, IconShieldCheck, IconCode, IconBrandLeetcode, IconRefresh, IconExternalLink, IconClock } from "@tabler/icons-react"
import { useStats } from "@/contexts/StatsContext.tsx"
import { useState, useEffect, useCallback } from "react"
import { format } from "date-fns"
import { LeetCodeModal } from "@/components/LeetCodeModal.tsx"
import { ZerodhaModal } from "@/components/ZerodhaModal.tsx"
import { disconnectZerodha, disconnectLeetCode, updateEmailPreferences } from "@/api/dashboard"
import { syncLeetCodeHistory, syncLeetCodeSubmissions, fetchLeetCodeSubmissions, LeetCodeSubmission } from "@/api/problems"
import { toast } from "sonner"
import { IconCurrencyRupee } from "@tabler/icons-react"

export default function Integrations() {
    const { stats, refreshStats } = useStats();
    const [isLeetCodeModalOpen, setIsLeetCodeModalOpen] = useState(false);
    const [isZerodhaModalOpen, setIsZerodhaModalOpen] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    const [isLoadingSubmissions, setIsLoadingSubmissions] = useState(false);
    const [leetcodeSubmissions, setLeetcodeSubmissions] = useState<LeetCodeSubmission[]>([]);

    const handleSyncHistory = async () => {
        setIsSyncing(true);
        try {
            const result = await syncLeetCodeHistory();
            if (result.synced > 0) {
                toast.success(`Synced ${result.synced} problems`, {
                    description: result.skipped > 0 ? `${result.skipped} already tracked, ${result.unmatched} not in database` : undefined,
                });
                await refreshStats();
            } else if (result.skipped > 0) {
                toast.info("All problems already synced", {
                    description: `${result.skipped} problems were already tracked`,
                });
            } else {
                toast.info("No solved problems found on LeetCode");
            }

            await loadLeetCodeSubmissions();
        } catch (e) {
            toast.error("Failed to sync LeetCode history");
            console.error(e);
        } finally {
            setIsSyncing(false);
        }
    };

    const loadLeetCodeSubmissions = useCallback(async () => {
        if (!stats?.leetcode_connected) {
            setLeetcodeSubmissions([]);
            return;
        }

        setIsLoadingSubmissions(true);
        try {
            try {
                await syncLeetCodeSubmissions();
            } catch (syncError) {
                console.warn("Submission sync failed, using cached records", syncError);
            }

            const result = await fetchLeetCodeSubmissions(100, format(new Date(), "yyyy-MM"));
            setLeetcodeSubmissions(result.submissions || []);
        } catch (e) {
            console.error(e);
            toast.error("Failed to load LeetCode submissions");
        } finally {
            setIsLoadingSubmissions(false);
        }
    }, [stats?.leetcode_connected, stats?.leetcode_username]);

    useEffect(() => {
        loadLeetCodeSubmissions();
    }, [loadLeetCodeSubmissions]);

    const handleToggle = async (id: string, checked: boolean) => {
        try {
            if (id === "resend") {
                await updateEmailPreferences(checked);
                toast.success(`Email notifications ${checked ? "enabled" : "disabled"}`);
            } else if (id === "leetcode" && !checked) {
                await disconnectLeetCode();
                toast.success("LeetCode disconnected");
            } else if (id === "zerodha" && !checked) {
                await disconnectZerodha();
                toast.success("Zerodha disconnected");
            }
            await refreshStats();
        } catch (e) {
            toast.error("Failed to update settings");
            console.error(e);
        }
    };

    const communicationIntegrations = [
        {
            id: "resend",
            name: "Resend",
            description: "Email notifications and system alerts.",
            icon: <IconMail className="text-sky-500" size={24} />,
            status: stats?.email_notifications !== false ? "connected" : "disconnected",
            type: "Active",
            details: "Sends penalty reports and streak reminders via secure SMTP."
        },
        {
            id: "discord",
            name: "Discord",
            description: "Real-time updates in your server.",
            icon: <IconBrandDiscord className="text-indigo-500" size={24} />,
            status: "coming-soon",
            type: "Nudger",
            details: "Webhooks for daily status and public accountability."
        },
        {
            id: "slack",
            name: "Slack",
            description: "Professional nudges for workspace teams.",
            icon: <IconBrandSlack className="text-rose-500" size={24} />,
            status: "coming-soon",
            type: "Nudger",
            details: "Direct messages and channel alerts for team-based DSA cycles."
        },
        {
            id: "whatsapp",
            name: "WhatsApp",
            description: "Direct notifications to your phone.",
            icon: <IconBrandWhatsapp className="text-emerald-500" size={24} />,
            status: "coming-soon",
            type: "Priority",
            details: "High-priority alerts for impending penalties."
        }
    ];

    const codePlatformIntegrations = [
        {
            id: "leetcode",
            name: "LeetCode",
            description: stats?.leetcode_username || "Core problem tracking system.",
            icon: <IconBrandLeetcode className="text-amber-500" size={24} />,
            status: stats?.leetcode_connected ? "connected" : "disconnected",
            type: "Source",
            details: "Syncs your daily solves and contest performance directly from your profile."
        }
    ];

    const tradingPlatformIntegrations = [
        {
            id: "zerodha",
            name: "Zerodha",
            description: stats?.zerodha_connected ? "Kite Connect Configured" : "Penalty Execution Hub",
            icon: <IconCurrencyRupee className="text-sky-500" size={24} />,
            status: stats?.zerodha_connected ? "connected" : "disconnected",
            type: "Penalty",
            details: "Executes automated stock purchases as penalties for missed goals. Required for Hardcore/God modes."
        }
    ];

    return (
        <SidebarProvider>
            <AppSidebar variant="inset" />
            <SidebarInset>
                <SiteHeader />
                <div className="flex flex-1 flex-col gap-10 p-4 md:p-8 max-w-6xl mx-auto w-full">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/20">
                                <IconPlug size={24} />
                            </div>
                            <h1 className="text-3xl font-black tracking-tight">Integrations</h1>
                        </div>
                        <p className="text-muted-foreground font-medium">Configure your external nudgers and communication hubs.</p>
                    </div>

                    {/* Communication Hubs */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <IconMail size={20} className="text-muted-foreground" />
                            <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Communication Hubs</h2>
                            <Separator className="flex-1 opacity-50" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {communicationIntegrations.map((item) => (
                                <IntegrationCard
                                    key={item.id}
                                    item={item}
                                    onToggle={(checked) => handleToggle(item.id, checked)}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Code Platforms */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <IconCode size={20} className="text-muted-foreground" />
                            <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Code Platforms</h2>
                            <Separator className="flex-1 opacity-50" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {codePlatformIntegrations.map((item) => (
                                <IntegrationCard
                                    key={item.id}
                                    item={item}
                                    onConfigure={() => {
                                        if (item.id === "leetcode") setIsLeetCodeModalOpen(true);
                                    }}
                                    onSync={item.id === "leetcode" && stats?.leetcode_connected ? handleSyncHistory : undefined}
                                    isSyncing={item.id === "leetcode" ? isSyncing : false}
                                    onToggle={(checked) => handleToggle(item.id, checked)}
                                />
                            ))}
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <IconBrandLeetcode size={20} className="text-muted-foreground" />
                            <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground">LeetCode Submissions</h2>
                            <Separator className="flex-1 opacity-50" />
                            <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 text-[10px] font-black uppercase tracking-widest"
                                onClick={loadLeetCodeSubmissions}
                                disabled={isLoadingSubmissions || !stats?.leetcode_connected}
                            >
                                {isLoadingSubmissions ? "Refreshing..." : "Refresh"}
                            </Button>
                        </div>

                        <Card className="border-border/50 bg-card/50 overflow-hidden">
                            <CardHeader className="pb-3">
                                <CardTitle className="text-lg font-bold">Recent solves pulled from LeetCode</CardTitle>
                                <CardDescription>
                                    Shows raw submissions directly from LeetCode, including problems that aren't part of GamLeet's curated set.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {!stats?.leetcode_connected ? (
                                    <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-5 text-sm text-muted-foreground">
                                        Connect LeetCode to see your recent submissions here.
                                    </div>
                                ) : isLoadingSubmissions ? (
                                    <div className="space-y-3">
                                        {[0, 1, 2].map((idx) => (
                                            <div key={idx} className="flex items-center justify-between rounded-2xl border border-border/50 bg-muted/10 p-4">
                                                <div className="space-y-2">
                                                    <div className="h-4 w-48 rounded bg-muted/60" />
                                                    <div className="h-3 w-32 rounded bg-muted/40" />
                                                </div>
                                                <div className="h-8 w-24 rounded bg-muted/40" />
                                            </div>
                                        ))}
                                    </div>
                                ) : leetcodeSubmissions.length ? (
                                    <div className="space-y-3">
                                        {leetcodeSubmissions.map((submission) => {
                                            const when = submission.timestamp ? new Date(submission.timestamp * 1000).toLocaleString(undefined, {
                                                month: "short",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            }) : "Just now";
                                            const isAccepted = (submission.status || "").toLowerCase() === "accepted";
                                            return (
                                                <div
                                                    key={submission.id || `${submission.slug}-${submission.timestamp}`}
                                                    className="flex flex-col gap-3 rounded-2xl border border-border/50 bg-muted/10 p-4 md:flex-row md:items-center md:justify-between"
                                                >
                                                    <div className="space-y-1">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="font-bold text-foreground">{submission.title || submission.slug || "Untitled problem"}</span>
                                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-widest ${isAccepted ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border border-amber-500/20"}`}>
                                                                {submission.status || "Unknown"}
                                                            </span>
                                                            {submission.gamleet_synced ? (
                                                                <span className="rounded-full border border-sky-500/20 bg-sky-500/10 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-sky-500">
                                                                    Synced{submission.sync_source ? ` · ${submission.sync_source}` : ""}
                                                                </span>
                                                            ) : (
                                                                <span className="rounded-full border border-border/60 bg-background/60 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                                    Direct from LeetCode
                                                                </span>
                                                            )}
                                                            {!submission.in_database && (
                                                                <span className="rounded-full border border-dashed border-border/60 bg-background/40 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                                                                    Not in GamLeet
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                                                            <span className="inline-flex items-center gap-1">
                                                                <IconClock size={12} />
                                                                {when}
                                                            </span>
                                                            {submission.slug && (
                                                                <span className="font-mono">/{submission.slug}</span>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {submission.url && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-8 text-[10px] font-black uppercase tracking-widest"
                                                            onClick={() => window.open(submission.url || undefined, "_blank")}
                                                        >
                                                            Open <IconExternalLink size={14} className="ml-1" />
                                                        </Button>
                                                    )}
                                                </div>
                                            )
                                        })}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed border-border/60 bg-muted/20 p-5 text-sm text-muted-foreground">
                                        No recent submissions found on LeetCode.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Trading Platforms */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-3">
                            <IconCurrencyRupee size={20} className="text-muted-foreground" />
                            <h2 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Trading Platforms</h2>
                            <Separator className="flex-1 opacity-50" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {tradingPlatformIntegrations.map((item) => (
                                <IntegrationCard
                                    key={item.id}
                                    item={item}
                                    onConfigure={() => {
                                        if (item.id === "zerodha") setIsZerodhaModalOpen(true);
                                    }}
                                    onLogin={async () => {
                                        if (item.id === "zerodha") {
                                            if (!stats?.zerodha_connected) {
                                                toast.error("Please configure your API credentials first");
                                                setIsZerodhaModalOpen(true);
                                                return;
                                            }
                                            const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
                                            window.location.href = `${baseUrl}/user/login`;
                                        }
                                    }}
                                    onToggle={(checked) => handleToggle(item.id, checked)}
                                />
                            ))}
                        </div>
                    </div>

                    <LeetCodeModal
                        isOpen={isLeetCodeModalOpen}
                        onClose={() => setIsLeetCodeModalOpen(false)}
                        onSuccess={() => {
                            refreshStats();
                        }}
                        currentUsername={stats?.leetcode_username}
                        currentAllowPaid={stats?.allow_paid}
                    />

                    <ZerodhaModal
                        isOpen={isZerodhaModalOpen}
                        onClose={() => setIsZerodhaModalOpen(false)}
                        onSuccess={() => {
                            refreshStats();
                        }}
                    />

                    <div className="mt-8 p-10 rounded-[2.5rem] bg-gradient-to-br from-primary/10 via-background to-secondary/10 border border-primary/10 flex flex-col items-center text-center gap-4 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="p-4 rounded-3xl bg-primary/20 text-primary border border-primary/30 shadow-2xl shadow-primary/20 transition-transform group-hover:scale-110">
                            <IconPlug size={40} />
                        </div>
                        <div className="relative z-10 space-y-2">
                            <h2 className="text-2xl font-black tracking-tight">Expand Your Ecosystem</h2>
                            <p className="text-muted-foreground max-w-lg font-medium">We're constantly adding new ways to keep you accountable. Suggest a new integration on our Discord.</p>
                        </div>
                        <Button
                            onClick={() => window.open("https://discord.gg/fJyw5FWep2", "_blank")}
                            className="mt-4 rounded-xl px-8 font-black uppercase tracking-widest text-xs h-12"
                        >
                            Submit Suggestion
                        </Button>
                    </div>
                </div>
            </SidebarInset>
        </SidebarProvider>
    )
}

function IntegrationCard({ item, onConfigure, onLogin, onSync, isSyncing, onToggle }: { item: any, onConfigure?: () => void, onLogin?: () => void, onSync?: () => void, isSyncing?: boolean, onToggle?: (checked: boolean) => void }) {
    const isConnected = item.status === "connected";
    const [localChecked, setLocalChecked] = useState(isConnected);
    const [isPending, setIsPending] = useState(false);

    // Sync local state with prop when prop changes (external update), allowing for optimistic updates to persist if pending
    useEffect(() => {
        if (!isPending) {
            setLocalChecked(isConnected);
        }
    }, [isConnected, isPending]);

    const handleSwitchChange = async (checked: boolean) => {
        if (!onToggle) return;

        // Optimistic update
        setLocalChecked(checked);
        setIsPending(true);

        try {
            await onToggle(checked);
        } catch (e) {
            // Revert on error
            setLocalChecked(!checked);
        } finally {
            setIsPending(false);
        }
    };

    return (
        <Card className="group relative overflow-hidden border-border/50 bg-card/50 transition-all hover:border-primary/30">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className="p-3 rounded-2xl bg-secondary/50 border border-border/50 transition-colors group-hover:border-primary/20">
                    {item.icon}
                </div>
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <CardTitle className="text-xl font-bold">{item.name}</CardTitle>
                        <Badge variant="outline" className="text-[10px] font-black uppercase tracking-widest px-1.5 py-0">
                            {item.type}
                        </Badge>
                    </div>
                    <CardDescription className="line-clamp-1">{item.description}</CardDescription>
                </div>
            </CardHeader>
            <CardContent className="pt-4">
                <p className="text-sm text-balance text-muted-foreground leading-relaxed font-medium">
                    {item.details}
                </p>
            </CardContent>
            <CardFooter className="pt-2 flex items-center justify-between">
                {isConnected ? (
                    <>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-xs font-bold text-emerald-500 tracking-wider uppercase">Active</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {onSync && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-[10px] font-black uppercase tracking-widest"
                                    onClick={onSync}
                                    disabled={isSyncing}
                                >
                                    {isSyncing ? (
                                        <IconRefresh size={14} className="animate-spin mr-1" />
                                    ) : (
                                        <IconRefresh size={14} className="mr-1" />
                                    )}
                                    {isSyncing ? "Syncing..." : "Sync History"}
                                </Button>
                            )}
                            {onConfigure && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 rounded-lg"
                                    onClick={onConfigure}
                                >
                                    <IconSettings size={16} />
                                </Button>
                            )}
                            {item.id === "zerodha" && onLogin && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-[10px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20"
                                    onClick={onLogin}
                                >
                                    Login
                                </Button>
                            )}
                            {/* For Zerodha/Leetcode, we retain the "Disconnect" switch logic. 
                                For Resend, we want a toggle. 
                                Since Resend behaves like a toggle, checking/unchecking is valid. 
                                For others, only unchecking (Disconnect) is valid here.
                            */}
                            <Switch
                                checked={localChecked}
                                disabled={isPending}
                                onCheckedChange={(checked) => {
                                    // Verify if this action is allowed
                                    if (item.id !== 'resend' && checked) {
                                        // If trying to turn ON Leetcode/Zerodha via switch, we likely don't support it this way 
                                        // (needs modal or login flow). But here we are in "isConnected" block.
                                        // So "checked" should be false (Disconnecting).
                                        return;
                                    }
                                    handleSwitchChange(checked);
                                }}
                            />
                        </div>
                    </>
                ) : item.status === "disconnected" ? (
                    <>
                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-amber-500" />
                            <span className="text-xs font-bold text-amber-500 tracking-wider uppercase">Not Linked</span>
                        </div>
                        <div className="flex items-center gap-2">
                            {item.id === "resend" ? (
                                <Switch
                                    checked={localChecked}
                                    disabled={isPending}
                                    onCheckedChange={handleSwitchChange}
                                />
                            ) : (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-[10px] font-black uppercase tracking-widest"
                                    onClick={onConfigure}
                                >
                                    Configure
                                </Button>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="flex items-center gap-2 opacity-50">
                            <div className="h-2 w-2 rounded-full bg-muted-foreground" />
                            <span className="text-xs font-bold tracking-wider uppercase">Development Phase</span>
                        </div>
                        <Button disabled variant="outline" size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest bg-muted/50 border-dashed">
                            Stay Tuned
                        </Button>
                    </>
                )}
            </CardFooter>
            {isConnected && (
                <div className="absolute top-4 right-4 text-emerald-500/20 group-hover:text-emerald-500/40 transition-colors">
                    <IconShieldCheck size={48} stroke={1} />
                </div>
            )}
        </Card>
    );
}
