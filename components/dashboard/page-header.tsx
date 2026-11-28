export const dashboardPage = 'mx-auto w-full max-w-6xl space-y-6 px-4 py-7 sm:px-8 sm:py-10'
export const dashboardCard = 'min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-6'
export const dashboardInput = 'w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-2 focus-visible:outline-ring'

export function PageHeader({ title, description }: { title: string; description: string }) {
  return <header className="space-y-2">
    <h1 className="library-title">{title}</h1>
    <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">{description}</p>
  </header>
}
