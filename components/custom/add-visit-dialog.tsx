"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth-context";

interface VisitData {
  visitDate: string;
  reason: string;
  doctor: string;
  notes?: string;
}

interface ApiError {
  error: string;
  message?: string;
}

interface VisitFormProps {
  patientId: string;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddVisitDialog({ patientId, isOpen, onClose, onSuccess }: VisitFormProps) {
  const { doctor } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");

    const form = e.currentTarget as HTMLFormElement;

    try {
      const formData = new FormData(form);
      const visitData: VisitData = {
        visitDate: formData.get("visitDate") as string,
        reason: formData.get("reason") as string,
        doctor: doctor?.name ? `Dr. ${doctor.name}` : "Unknown Doctor",
        notes: formData.get("notes") as string || undefined,
      };

      // Validate required fields
      if (!visitData.visitDate || !visitData.reason) {
        throw new Error("Please fill in all required fields");
      }

      const response = await fetch(`/api/patients/${patientId}/visits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: 'include',
        body: JSON.stringify(visitData),
      });

      const data = await response.json();

      if (!response.ok) {
        const apiError = data as ApiError;
        throw new Error(apiError.message || apiError.error || "Failed to add visit");
      }

      onSuccess(); // Refresh the patient data
      onClose(); // Close the dialog
      form.reset(); // Reset the form
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add visit");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split("T")[0];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Visit</DialogTitle>
          <DialogDescription>
            Add a new visit record for the patient. Fields marked with
            <span className="text-red-500 font-semibold"> * </span>
            are required.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-md mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label className="text-sm font-medium" htmlFor="visitDate">
                Visit Date<span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="visitDate"
                name="visitDate"
                type="date"
                max={today}
                defaultValue={today}
                required
                disabled={isSubmitting}
                aria-required="true"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium" htmlFor="doctor">
                Doctor
              </Label>
              <Input
                id="doctor"
                name="doctor"
                value={doctor?.name ? `Dr. ${doctor.name}` : ""}
                placeholder={doctor?.name ? "" : "Loading doctor information..."}
                disabled={true}
                className="bg-muted"
                readOnly
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium" htmlFor="reason">
                Reason for Visit<span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="reason"
                name="reason"
                placeholder="Enter reason for visit"
                required
                disabled={isSubmitting}
                aria-required="true"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium" htmlFor="notes">
                Notes
              </Label>
              <Textarea
                id="notes"
                name="notes"
                placeholder="Enter visit notes (optional)"
                rows={3}
                disabled={isSubmitting}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Adding..." : "Add Visit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}