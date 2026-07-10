"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea, Select } from "@/components/ui/FormField";
import { Badge } from "@/components/ui/Badge";
import type { FollowUp, FollowUpInput } from "@/lib/types/followUp";
import { FOLLOW_UP_TYPES, emptyFollowUpInput, isOverdue } from "@/lib/types/followUp";
import { followUpToInput } from "@/lib/types/followUp";
import { createFollowUp, updateFollowUp, deleteFollowUp } from "@/app/(protected)/applications/[id]/followups-actions";
import { formatDateTime, localDatetimeToIso } from "@/lib/utils/format";
import { CheckCircle2, Clock, Trash2, Edit2, Plus, AlertCircle } from "lucide-react";

interface FollowUpsSectionProps {
  applicationId: string;
  followUps: FollowUp[];
}

export function FollowUpsSection({ applicationId, followUps }: FollowUpsSectionProps) {
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [values, setValues] = useState<FollowUpInput>(emptyFollowUpInput());
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleAddFollowUp() {
    const payload: FollowUpInput = {
      ...values,
      due_at: localDatetimeToIso(values.due_at) ?? "",
      completed_at: localDatetimeToIso(values.completed_at) ?? "",
    };
    setError(null);
    startTransition(async () => {
      const result = await createFollowUp(applicationId, payload);
      if (!result.success) {
        setError(result.message);
        return;
      }
      setValues(emptyFollowUpInput());
      setShowForm(false);
      router.refresh();
    });
  }

  function handleQuickAction(followUpId: string, action: "complete" | "cancel" | "reopen") {
    const followUp = followUps.find(f => f.id === followUpId);
    if (!followUp) return;

    const payload: FollowUpInput = {
      ...followUpToInput(followUp),
      due_at: localDatetimeToIso(followUpToInput(followUp).due_at) ?? "",
      status: action === "complete" ? "Completed" : action === "cancel" ? "Cancelled" : "Pending",
      completed_at: action === "complete" ? new Date().toISOString() : "",
    };

    setError(null);
    startTransition(async () => {
      const result = await updateFollowUp(followUpId, applicationId, payload);
      if (!result.success) {
        setError(result.message);
        return;
      }
      router.refresh();
    });
  }

  if (followUps.length === 0 && !showForm) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border-2 border-dashed border-neutral-200 bg-neutral-50 py-12 text-center">
          <Clock className="mx-auto mb-3 h-8 w-8 text-neutral-400" />
          <p className="text-sm font-medium text-neutral-600">No follow-ups yet</p>
          <p className="text-xs text-neutral-500">Create a follow-up to track things you need to do</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="gap-2" fullWidth>
          <Plus className="h-4 w-4" />
          Add Follow-up
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-danger-200 bg-danger-50 p-3">
          <p className="text-sm font-medium text-danger-800">{error}</p>
        </div>
      )}

      {showForm && (
        <Card>
          <div className="border-b border-neutral-200 px-6 py-4">
            <h3 className="text-base font-semibold text-neutral-900">New Follow-up</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Type" htmlFor="type" required>
                <Select
                  id="type"
                  value={values.follow_up_type}
                  onChange={(e) => setValues(v => ({ ...v, follow_up_type: e.target.value as any }))}
                >
                  {FOLLOW_UP_TYPES.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              </Field>
              <Field label="Due Date" htmlFor="due_date" required>
                <Input
                  id="due_date"
                  type="datetime-local"
                  value={values.due_at}
                  onChange={(e) => setValues(v => ({ ...v, due_at: e.target.value }))}
                />
              </Field>
            </div>
            <Field label="Title" htmlFor="title" required>
              <Input
                id="title"
                value={values.title}
                onChange={(e) => setValues(v => ({ ...v, title: e.target.value }))}
                placeholder="e.g., Follow up on offer"
              />
            </Field>
            <Field label="Description" htmlFor="description">
              <Textarea
                id="description"
                value={values.description}
                onChange={(e) => setValues(v => ({ ...v, description: e.target.value }))}
                rows={3}
              />
            </Field>
            <div className="flex gap-2">
              <Button onClick={handleAddFollowUp} disabled={isPending || !values.title}>
                Save Follow-up
              </Button>
              <Button onClick={() => { setShowForm(false); setValues(emptyFollowUpInput()); }} variant="outline" disabled={isPending}>
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {followUps.map((followUp) => (
          <Card key={followUp.id} className={isOverdue(followUp) ? "border-danger-200 bg-danger-50" : ""}>
            <div className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-neutral-900">{followUp.title}</span>
                    <Badge size="sm" variant={followUp.status === "Pending" && isOverdue(followUp) ? "danger" : followUp.status === "Completed" ? "success" : "primary"}>
                      {isOverdue(followUp) ? "Overdue" : followUp.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-neutral-600">{followUp.follow_up_type}</p>
                  <p className="text-xs text-neutral-500 mt-1">Due {formatDateTime(followUp.due_at)}</p>
                  {followUp.description && (
                    <p className="text-xs text-neutral-600 mt-2">{followUp.description}</p>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  {followUp.status === "Pending" && (
                    <>
                      <Button size="sm" variant="ghost" onClick={() => handleQuickAction(followUp.id, "complete")} disabled={isPending}>
                        <CheckCircle2 className="h-4 w-4 text-success-600" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleQuickAction(followUp.id, "cancel")} disabled={isPending}>
                        <Clock className="h-4 w-4 text-neutral-600" />
                      </Button>
                    </>
                  )}
                  {followUp.status !== "Pending" && (
                    <Button size="sm" variant="ghost" onClick={() => handleQuickAction(followUp.id, "reopen")} disabled={isPending}>
                      <AlertCircle className="h-4 w-4 text-primary-600" />
                    </Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => handleQuickAction(followUp.id, followUp.status === "Pending" ? "complete" : "reopen")} disabled={isPending}>
                    <Trash2 className="h-4 w-4 text-danger-600" />
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {!showForm && (
        <Button onClick={() => setShowForm(true)} variant="outline" fullWidth className="gap-2">
          <Plus className="h-4 w-4" />
          Add Follow-up
        </Button>
      )}
    </div>
  );
}
