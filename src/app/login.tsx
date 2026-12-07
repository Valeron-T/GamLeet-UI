import { LoginForm } from "@/components/login-form"

const FEATURES = [
  {
    title: "Daily quota",
    body: "3 curated LeetCode problems a day (Easy / Medium / Hard), verified automatically against your submissions.",
  },
  {
    title: "Real stakes",
    body: "Skip a day and the backend places a real market buy order for a random volatile stock via Zerodha Kite Connect.",
  },
  {
    title: "Streaks & power-ups",
    body: "Solving daily earns GamCoins and XP. Spend them on Streak Freezes and Penalty Shields to protect your wallet.",
  },
  {
    title: "Leaderboard",
    body: "Public rankings by XP, problems solved and current streak.",
  },
]

const STACK = ["React 19", "TypeScript", "Tailwind 4", "FastAPI", "PostgreSQL", "Redis", "Docker"]

const SCREENSHOT_SLOTS = ["Dashboard", "Daily problems", "Leaderboard"]

export default function LoginPage() {
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-2">
      <section className="flex flex-col justify-center gap-8 border-b border-border p-6 md:p-10 lg:border-b-0 lg:border-r">
        <div className="space-y-3 max-w-lg">
          <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            gamleet.valeron.me
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Solve LeetCode daily, or it spends your money.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            GamLeet links your LeetCode consistency to your Zerodha brokerage account.
            Keep the streak and earn GamCoins and XP. Miss a day and it executes a real
            market order for a random volatile stock, then emails you the receipt.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 max-w-lg">
          {FEATURES.map((f) => (
            <div key={f.title} className="border border-border rounded-md bg-card p-4 space-y-1.5">
              <h2 className="text-sm font-semibold text-foreground">{f.title}</h2>
              <p className="text-xs leading-relaxed text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 max-w-lg">
          {STACK.map((s) => (
            <span
              key={s}
              className="border border-border rounded-sm px-2 py-1 font-mono text-[11px] text-muted-foreground"
            >
              {s}
            </span>
          ))}
        </div>

        {/* TODO: replace these placeholders with real product screenshots */}
        <div className="grid gap-3 sm:grid-cols-3 max-w-lg">
          {SCREENSHOT_SLOTS.map((slot) => (
            <div
              key={slot}
              className="flex aspect-video items-center justify-center border border-dashed border-border rounded-md"
            >
              <span className="font-mono text-[11px] text-muted-foreground">{slot} - soon</span>
            </div>
          ))}
        </div>

        <div className="flex gap-4 max-w-lg font-mono text-[11px] uppercase tracking-wider">
          <a
            href="https://github.com/Valeron-T/GamLeet"
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground underline-offset-4 hover:underline"
          >
            Backend source
          </a>
          <a
            href="https://github.com/Valeron-T/GamLeet-UI"
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground underline-offset-4 hover:underline"
          >
            Frontend source
          </a>
        </div>
      </section>

      <LoginForm />
    </div>
  )
}
