import { useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import {
  TrendingUp,
  DollarSign,
  Briefcase,
  Percent,
} from "lucide-react"
import { useApplications } from "@/hooks/use-applications"
import { PageHeader } from "@/components/PageHeader"
import { InsightCard } from "@/components/InsightCard"

export const Route = createFileRoute("/_protected/offers")({
  component: OffersView,
})

function OffersView() {
  const { apps } = useApplications()
  const offerApps = apps.filter((a) => a.stage === "offer")

  const parseSalaryStr = (str: string) => {
    const matches = str.match(/\d+/g)
    return matches ? Math.max(...matches.map(Number)) * 1000 : 150000
  }

  const appA = offerApps[0]
  const nameA = appA ? appA.company : "Figma (Demo)"
  const [baseA, setBaseA] = useState(appA && appA.salary !== "TBD" && appA.salary !== "N/A" ? parseSalaryStr(appA.salary) : 195000)
  const [equityA, setEquityA] = useState(50000)
  const [bonusA, setBonusA] = useState(15000)

  const appB = offerApps[1]
  const nameB = appB ? appB.company : "Stripe (Demo)"
  const [baseB, setBaseB] = useState(appB && appB.salary !== "TBD" && appB.salary !== "N/A" ? parseSalaryStr(appB.salary) : 185000)
  const [equityB, setEquityB] = useState(65000)
  const [bonusB, setBonusB] = useState(10000)

  const [taxRate, setTaxRate] = useState(30) // percentage

  const totalA = baseA + equityA + bonusA
  const totalB = baseB + equityB + bonusB

  const takeHomeA = totalA * (1 - taxRate / 100)
  const takeHomeB = totalB * (1 - taxRate / 100)

  const maxComp = Math.max(takeHomeA, takeHomeB)

  // Scores based on metrics (higher total gets better score)
  const scoreA = Math.round((takeHomeA / maxComp) * 100)
  const scoreB = Math.round((takeHomeB / maxComp) * 100)

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
      <PageHeader
        title="Offer Analysis"
        description="Perform side-by-side financial simulations to compare competing compensation packages."
      />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Offer A Control Deck */}
        <div className="flex flex-col gap-6">
          <Card className="border-border/80">
            <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
              <span className="text-[10px] font-bold text-primary uppercase tracking-wider block mb-1">
                Primary Package
              </span>
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-primary" />
                <span>Offer A — {nameA}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Base Salary */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="baseA" className="text-muted-foreground">Base Salary</Label>
                  <span className="text-foreground">${baseA.toLocaleString()}</span>
                </div>
                <Slider
                  id="baseA"
                  min={100000}
                  max={250000}
                  step={5000}
                  value={[baseA]}
                  onValueChange={(val: any) => setBaseA(Array.isArray(val) ? val[0] : val)}
                  className="py-2"
                />
              </div>

              {/* Equity */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="equityA" className="text-muted-foreground">Equity (annualized)</Label>
                  <span className="text-foreground">${equityA.toLocaleString()}</span>
                </div>
                <Slider
                  id="equityA"
                  min={0}
                  max={120000}
                  step={5000}
                  value={[equityA]}
                  onValueChange={(val: any) => setEquityA(Array.isArray(val) ? val[0] : val)}
                  className="py-2"
                />
              </div>

              {/* Sign-on Bonus */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="bonusA" className="text-muted-foreground">Signing/Annual Bonus</Label>
                  <span className="text-foreground">${bonusA.toLocaleString()}</span>
                </div>
                <Slider
                  id="bonusA"
                  min={0}
                  max={50000}
                  step={2500}
                  value={[bonusA]}
                  onValueChange={(val: any) => setBonusA(Array.isArray(val) ? val[0] : val)}
                  className="py-2"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Offer B Control Deck */}
        <div className="flex flex-col gap-6">
          <Card className="border-border/80">
            <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider block mb-1">
                Competing Package
              </span>
              <CardTitle className="text-base font-bold text-foreground flex items-center gap-2">
                <Briefcase className="h-4.5 w-4.5 text-amber-500" />
                <span>Offer B — {nameB}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              {/* Base Salary */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="baseB" className="text-muted-foreground">Base Salary</Label>
                  <span className="text-foreground">${baseB.toLocaleString()}</span>
                </div>
                <Slider
                  id="baseB"
                  min={100000}
                  max={250000}
                  step={5000}
                  value={[baseB]}
                  onValueChange={(val: any) => setBaseB(Array.isArray(val) ? val[0] : val)}
                  className="py-2"
                />
              </div>

              {/* Equity */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="equityB" className="text-muted-foreground">Equity (annualized)</Label>
                  <span className="text-foreground">${equityB.toLocaleString()}</span>
                </div>
                <Slider
                  id="equityB"
                  min={0}
                  max={120000}
                  step={5000}
                  value={[equityB]}
                  onValueChange={(val: any) => setEquityB(Array.isArray(val) ? val[0] : val)}
                  className="py-2"
                />
              </div>

              {/* Sign-on Bonus */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="bonusB" className="text-muted-foreground">Signing/Annual Bonus</Label>
                  <span className="text-foreground">${bonusB.toLocaleString()}</span>
                </div>
                <Slider
                  id="bonusB"
                  min={0}
                  max={50000}
                  step={2500}
                  value={[bonusB]}
                  onValueChange={(val: any) => setBonusB(Array.isArray(val) ? val[0] : val)}
                  className="py-2"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Living Comparison Analytics */}
        <div className="flex flex-col gap-6">
          {/* Comparison Scoreboard */}
          <Card className="hover:border-foreground/10 transition-all duration-300">
            <CardHeader className="border-b border-border/60 pb-4">
              <CardTitle className="text-sm font-bold text-foreground uppercase tracking-wider">
                Financial Evaluation
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-5">
              {/* Package A Total */}
              <div className="flex justify-between items-baseline border-b border-border pb-3.5">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    {nameA} Total Valuation
                  </span>
                  <div className="text-2xl font-extrabold text-foreground mt-1 flex items-center gap-0.5">
                    <DollarSign className="h-5 w-5 text-emerald-500" />
                    <span>{totalA.toLocaleString()}</span>
                  </div>
                </div>
                <span className="bg-primary/10 text-primary border border-primary/20 text-xs font-bold px-2 py-0.5 rounded">
                  Score: {scoreA}/100
                </span>
              </div>

              {/* Package B Total */}
              <div className="flex justify-between items-baseline border-b border-border pb-3.5">
                <div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    {nameB} Total Valuation
                  </span>
                  <div className="text-2xl font-extrabold text-foreground mt-1 flex items-center gap-0.5">
                    <DollarSign className="h-5 w-5 text-emerald-500" />
                    <span>{totalB.toLocaleString()}</span>
                  </div>
                </div>
                <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold px-2 py-0.5 rounded">
                  Score: {scoreB}/100
                </span>
              </div>

              {/* Tax Slider */}
              <div className="space-y-2 pt-2">
                <div className="flex justify-between text-xs font-semibold">
                  <Label htmlFor="taxRate" className="text-muted-foreground flex items-center gap-1">
                    <Percent className="h-3.5 w-3.5" />
                    <span>Estimated Tax Rate</span>
                  </Label>
                  <span className="text-foreground">{taxRate}%</span>
                </div>
                <Slider
                  id="taxRate"
                  min={0}
                  max={60}
                  step={1}
                  value={[taxRate]}
                  onValueChange={(val: any) => setTaxRate(Array.isArray(val) ? val[0] : val)}
                  className="py-1"
                />
              </div>

              {/* Estimated Post-Tax Take Home */}
              <div className="bg-muted/30 border border-border/40 p-4 rounded-xl space-y-2.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">{nameA} Est. Take Home:</span>
                  <span className="text-foreground">${Math.round(takeHomeA).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">{nameB} Est. Take Home:</span>
                  <span className="text-foreground">${Math.round(takeHomeB).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Core Decision Summary Tip */}
          <InsightCard
            icon={TrendingUp}
            iconColor="text-emerald-500"
            title="Decision Strategy"
          >
            {totalA > totalB ? (
              <span>
                <strong>{nameA}</strong> is currently leading by{" "}
                <span className="text-primary font-bold">${(totalA - totalB).toLocaleString()}</span> in total
                gross annual value.
              </span>
            ) : totalB > totalA ? (
              <span>
                <strong>{nameB}</strong> is currently leading by{" "}
                <span className="text-primary font-bold">${(totalB - totalA).toLocaleString()}</span> in total
                gross annual value.
              </span>
            ) : (
              <span>Both offers have identical total gross annual value.</span>
            )}
            {" "}Evaluate how liquidity and growth opportunities influence your overall risk tolerance.
          </InsightCard>
        </div>
      </div>
    </div>
  )
}
