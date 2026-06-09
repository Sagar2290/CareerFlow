import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  User,
  Link2,
  Calendar,
  Save,
  Target,
} from "lucide-react"
import { PageHeader } from "@/components/PageHeader"

export const Route = createFileRoute("/_protected/settings")({
  component: SettingsView,
})

function SettingsView() {
  const { user } = Route.useRouteContext()

  // Local form state
  const [name, setName] = useState(user.name || "Jane Doe")
  const email = user.email || "jane.doe@example.com"
  const [title, setTitle] = useState("Senior Product Designer")
  const [location, setLocation] = useState("San Francisco, CA")
  const [monthlyGoal, setMonthlyGoal] = useState(((user as any)?.monthlyGoal as number) || 50)

  // Integrations state
  const [gcalConnected, setGcalConnected] = useState(true)
  const [linkedinConnected, setLinkedinConnected] = useState(false)
  const [githubConnected, setGithubConnected] = useState(true)

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setTimeout(() => {
      setSaving(false)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }, 1000)
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto w-full">
      <PageHeader
        title="Settings"
        description="Configure your personal profile metadata, job search parameters, and platform integrations."
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* User Profile Preferences */}
        <Card className="border-border/80">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <User className="h-4.5 w-4.5 text-primary" />
              <span>Personal Profile</span>
            </CardTitle>
            <CardDescription>Adjust your public name and career identification metadata.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-bold text-muted-foreground uppercase">
                  Full Name
                </Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-muted/10 border-border/80"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-bold text-muted-foreground uppercase">
                  Email Address
                </Label>
                <Input
                  id="email"
                  type="email"
                  disabled
                  value={email}
                  className="bg-muted/30 border-border/40 text-muted-foreground cursor-not-allowed"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
              <div className="space-y-1.5">
                <Label htmlFor="title" className="text-xs font-bold text-muted-foreground uppercase">
                  Target Professional Title
                </Label>
                <Input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-muted/10 border-border/80"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location" className="text-xs font-bold text-muted-foreground uppercase">
                  Default Target Location
                </Label>
                <Input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="bg-muted/10 border-border/80"
                />
              </div>
            </div>
            
            {/* Job Search Parameters */}
            <div className="border-t border-border/50 pt-4 mt-2">
              <h4 className="text-sm font-bold text-foreground flex items-center gap-2 mb-3">
                <Target className="h-4 w-4 text-primary" />
                <span>Job Search Goals</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="monthlyGoal" className="text-xs font-bold text-muted-foreground uppercase">
                    Monthly Application Target
                  </Label>
                  <Input
                    id="monthlyGoal"
                    type="number"
                    min={1}
                    max={500}
                    value={monthlyGoal}
                    onChange={(e) => setMonthlyGoal(parseInt(e.target.value) || 50)}
                    className="bg-muted/10 border-border/80"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">
                    Used to track your pace in the dashboard widgets.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Integration Card */}
        <Card className="border-border/80">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
              <Link2 className="h-4.5 w-4.5 text-primary" />
              <span>Integrations & Connections</span>
            </CardTitle>
            <CardDescription>Authorize links to sync application schedules and repositories.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4.5">
            {/* Google Calendar */}
            <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-card/30">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Calendar className="h-4.5 w-4.5 text-primary" />
                  <span>Google Calendar Sync</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  Synchronize scheduled job interviews directly into your personal calendar feed.
                </p>
              </div>
              <Switch
                checked={gcalConnected}
                onCheckedChange={setGcalConnected}
              />
            </div>

            {/* GitHub Account */}
            <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-card/30">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Link2 className="h-4.5 w-4.5 text-primary" />
                  <span>GitHub Repository Sync</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  Import active project statistics to showcase in system resumes.
                </p>
              </div>
              <Switch
                checked={githubConnected}
                onCheckedChange={setGithubConnected}
              />
            </div>

            {/* LinkedIn Network */}
            <div className="flex items-center justify-between p-4 border border-border rounded-xl bg-card/30">
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                  <Link2 className="h-4.5 w-4.5 text-primary" />
                  <span>LinkedIn Outreach</span>
                </h4>
                <p className="text-xs text-muted-foreground">
                  Autofill applications using historical LinkedIn background profiles.
                </p>
              </div>
              <Switch
                checked={linkedinConnected}
                onCheckedChange={setLinkedinConnected}
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Submission Button */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="text-xs font-bold text-emerald-500 animate-fade-in">
              Preferences saved successfully!
            </span>
          )}
          <Button
            type="submit"
            disabled={saving}
            className="font-bold gap-1.5 px-6 shrink-0 shadow-sm"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? "Saving Changes..." : "Save Settings"}</span>
          </Button>
        </div>
      </form>
    </div>
  )
}
