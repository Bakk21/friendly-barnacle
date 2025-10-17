"use client"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Trash2 } from "lucide-react"

interface SavedJobsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  savedJobs: any[]
  onLoadJob: (job: any) => void
  onDeleteJob: (jobId: string) => void
}

export function SavedJobsDialog({ open, onOpenChange, savedJobs, onLoadJob, onDeleteJob }: SavedJobsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Saved Jobs</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto">
          {savedJobs.length === 0 ? (
            <p className="text-center text-muted-foreground">No saved jobs found</p>
          ) : (
            <div className="grid gap-4">
              {savedJobs.map((job) => (
                <Card key={job.id} className="relative">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-medium">{job.name}</h3>
                        <p className="text-sm text-muted-foreground">{new Date(job.createdAt).toLocaleDateString()}</p>
                        <p className="text-sm">
                          {job.stage.title} - {job.stage.materials.length} materials, {job.stage.labor.length} labor
                          items
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">£{job.stage.total.toFixed(2)}</p>
                        <Button variant="outline" size="sm" onClick={() => onLoadJob(job)}>
                          Load
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => onDeleteJob(job.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
