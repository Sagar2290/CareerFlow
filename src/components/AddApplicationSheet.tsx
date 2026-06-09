import * as React from "react"
import { useState, useEffect } from "react"
import { z } from "zod"
import { useQueryClient } from "@tanstack/react-query"
import { createApplication } from "@/server/functions/applications"
import type { JobApplication } from "@/types/application"
import { toast } from "sonner"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet"
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { PlusCircle, AlertTriangle } from "lucide-react"

const addApplicationSchema = z.object({
  company: z.string().min(1, "Company name is required"),
  role: z.string().min(1, "Role title is required"),
  location: z.string().optional(),
  locationType: z.enum(["Remote", "Hybrid", "On-site"]),
  salary: z.string().optional(),
  stage: z.enum(["wishlist", "applied", "interviewing", "offer", "rejected", "declined"]),
  notes: z.string().min(1, "Job description / role requirements are required"),
})

type AddApplicationInput = z.infer<typeof addApplicationSchema>



interface AddApplicationSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialStage?: JobApplication["stage"]
  onSuccess?: () => void
}

export function AddApplicationSheet({
  open,
  onOpenChange,
  initialStage = "wishlist",
  onSuccess,
}: AddApplicationSheetProps) {
  const queryClient = useQueryClient()

  // Creation State
  const [company, setCompany] = useState("")
  const [role, setRole] = useState("")
  const [location, setLocation] = useState("")
  const [locationType, setLocationType] = useState<JobApplication["locationType"]>("Remote")
  const [salary, setSalary] = useState("")
  const [stage, setStage] = useState<JobApplication["stage"]>(initialStage)
  const [notes, setNotes] = useState("")
  const [errors, setErrors] = useState<Partial<Record<keyof AddApplicationInput, string>>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Reset stage when initialStage prop changes
  useEffect(() => {
    if (open) {
      setStage(initialStage)
    }
  }, [initialStage, open])

  const resetForm = () => {
    setCompany("")
    setRole("")
    setLocation("")
    setLocationType("Remote")
    setSalary("")
    setStage("wishlist")
    setNotes("")
    setErrors({})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const result = addApplicationSchema.safeParse({
      company,
      role,
      location: location || undefined,
      locationType,
      salary: salary || undefined,
      stage,
      notes,
    })

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof AddApplicationInput, string>> = {}
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as keyof AddApplicationInput] = err.message
        }
      })
      setErrors(fieldErrors)
      setIsSubmitting(false)
      return
    }

    setErrors({})

    try {
      await createApplication({
        data: {
          company,
          role,
          location: location || "Remote",
          locationType,
          salary,
          stage: stage === "interviewing" ? "interview" : stage,
          notes: notes,
        },
      })

      await queryClient.invalidateQueries({ queryKey: ["applications"] })
      toast.success("Application created successfully!")
      onOpenChange(false)
      resetForm()
      if (onSuccess) onSuccess()
    } catch (err: any) {
      console.error(err)
      toast.error(err.message || "Failed to create application.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={(val) => {
      onOpenChange(val)
      if (!val) resetForm()
    }}>
      <SheetContent className="sm:max-w-md md:max-w-lg w-full flex flex-col h-full bg-card border-l border-border/70 p-0 shadow-2xl">
        <SheetHeader className="p-6 border-b border-border/60">
          <SheetTitle className="text-xl font-extrabold tracking-tight flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-primary" />
            <span>Add Job Application</span>
          </SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Add details of the new target role. Standard timelines will initialize automatically.
          </SheetDescription>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          <FieldGroup>
            {/* Company Name */}
            <Field data-invalid={!!errors.company}>
              <FieldLabel htmlFor="company" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Company Name *
              </FieldLabel>
              <Input
                id="company"
                type="text"
                value={company}
                onChange={(e) => {
                  setCompany(e.target.value)
                  if (errors.company) {
                    setErrors((prev) => ({ ...prev, company: undefined }))
                  }
                }}
                placeholder="e.g. Stripe, OpenAI"
                aria-invalid={!!errors.company}
              />
              {errors.company && (
                <FieldError className="text-[10px] font-bold text-destructive mt-1 flex items-center gap-1">
                  <AlertTriangle className="size-3 shrink-0" />
                  <span>{errors.company}</span>
                </FieldError>
              )}
            </Field>

            {/* Role Title */}
            <Field data-invalid={!!errors.role}>
              <FieldLabel htmlFor="role" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Role Title *
              </FieldLabel>
              <Input
                id="role"
                type="text"
                value={role}
                onChange={(e) => {
                  setRole(e.target.value)
                  if (errors.role) {
                    setErrors((prev) => ({ ...prev, role: undefined }))
                  }
                }}
                placeholder="e.g. Senior Product Engineer"
                aria-invalid={!!errors.role}
              />
              {errors.role && (
                <FieldError className="text-[10px] font-bold text-destructive mt-1 flex items-center gap-1">
                  <AlertTriangle className="size-3 shrink-0" />
                  <span>{errors.role}</span>
                </FieldError>
              )}
            </Field>

            {/* Location & Workplace Type Grid */}
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="location" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Location
                </FieldLabel>
                <Input
                  id="location"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, Remote"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="locationType" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Workplace Type
                </FieldLabel>
                <Select value={locationType} onValueChange={(val) => setLocationType(val as any)}>
                  <SelectTrigger className="w-full h-10 mt-1.5">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                    <SelectItem value="On-site">On-site</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {/* Salary Range & Initial Stage Grid */}
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel htmlFor="salary" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Salary Range / Rate
                </FieldLabel>
                <Input
                  id="salary"
                  type="text"
                  value={salary}
                  onChange={(e) => setSalary(e.target.value)}
                  placeholder="e.g. $140k - $175k"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="stage" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Initial Stage
                </FieldLabel>
                <Select value={stage} onValueChange={(val) => setStage(val as any)}>
                  <SelectTrigger className="w-full h-10 mt-1.5">
                    <SelectValue placeholder="Select stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="wishlist">Wishlist</SelectItem>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="interviewing">Interviewing</SelectItem>
                    <SelectItem value="offer">Offer</SelectItem>
                    <SelectItem value="rejected">Rejected (by Company)</SelectItem>
                    <SelectItem value="declined">Declined / Withdrawn</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {/* Job Description Textarea */}
            <Field data-invalid={!!errors.notes}>
              <FieldLabel htmlFor="notes" className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Job Description / Role Requirements *
              </FieldLabel>
              <Textarea
                id="notes"
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value)
                  if (errors.notes) {
                    setErrors((prev) => ({ ...prev, notes: undefined }))
                  }
                }}
                placeholder="Paste the full job description text here. Our AI Agent will use this to extract details and analyze your resume fit."
                aria-invalid={!!errors.notes}
                className="min-h-32"
              />
              {errors.notes && (
                <FieldError className="text-[10px] font-bold text-destructive mt-1 flex items-center gap-1">
                  <AlertTriangle className="size-3 shrink-0" />
                  <span>{errors.notes}</span>
                </FieldError>
              )}
            </Field>
          </FieldGroup>

          <div className="flex justify-end gap-3 pt-6 border-t border-border/50">
            <Button
              variant="outline"
              type="button"
              onClick={() => {
                onOpenChange(false)
                resetForm()
              }}
              className="rounded-xl font-bold cursor-pointer"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="rounded-xl font-bold cursor-pointer">
              {isSubmitting ? "Saving..." : "Save Application"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
