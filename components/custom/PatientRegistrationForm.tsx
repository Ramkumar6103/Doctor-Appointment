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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

// Note: In a real project, you'd import zod like this:
// import { z } from "zod";
// For this demo, we'll use a simplified validation approach

interface FormData {
  fullName: string;
  age: string;
  gender: string;
  contactNumber: string;
  email: string;
  address: string;
  dateOfBirth: string;
  bloodGroup: string;
  medicalHistory: string;
  currentSymptoms: string;
}

interface FormErrors {
  [key: string]: string;
}

interface PatientFormProps {
  isOpen: boolean;
  onClose: () => void;
}

// Validation functions (Zod-style validation logic)
const validateField = (name: string, value: string): string | null => {
  switch (name) {
    case "fullName":
      if (!value.trim()) return "Full Name is required";
      if (value.trim().length < 2) return "Name must be at least 2 characters";
      if (value.trim().length > 100) return "Name is too long";
      return null;

    case "age":
      if (!value.trim()) return "Age is required";
      const ageNum = parseInt(value);
      if (isNaN(ageNum) || ageNum <= 0 || ageNum >= 150) {
        return "Please enter a valid age (1-149)";
      }
      return null;

    case "gender":
      if (!value) return "Please select a gender";
      return null;

    case "contactNumber":
      if (!value.trim()) return "Contact Number is required";
      const phoneRegex = /^\+?[\d\s\-()]{10,}$/;
      if (!phoneRegex.test(value)) {
        return "Please enter a valid phone number";
      }
      return null;

    case "email":
      if (!value.trim()) return "Email is required";
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        return "Please enter a valid email address";
      }
      return null;

    case "address":
      if (!value.trim()) return "Address is required";
      if (value.trim().length < 10) {
        return "Address must be at least 10 characters";
      }
      return null;

    case "dateOfBirth":
      if (!value) return "Date of Birth is required";
      return null;

    case "bloodGroup":
      if (!value) return "Please select a blood group";
      return null;

    default:
      return null;
  }
};

export default function PatientRegistrationDialog({
  isOpen,
  onClose,
}: PatientFormProps) {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    age: "",
    gender: "",
    contactNumber: "",
    email: "",
    address: "",
    dateOfBirth: "",
    bloodGroup: "",
    medicalHistory: "",
    currentSymptoms: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [key: string]: boolean }>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    Object.keys(formData).forEach((key) => {
      const error = validateField(key, formData[key as keyof FormData]);
      if (error) {
        newErrors[key] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (name: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Real-time validation after field is touched or form submit attempted
    if (touched[name] || submitAttempted) {
      const error = validateField(name, value);
      setErrors((prev) => ({
        ...prev,
        [name]: error || "",
      }));
    }
  };

  const handleBlur = (name: string) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, formData[name as keyof FormData]);
    if (error) {
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitAttempted(true);

    if (validateForm()) {
      setIsSubmitting(true);
      try {
        const patientData = {
          name: formData.fullName,
          age: parseInt(formData.age),
          gender: formData.gender,
          bloodGroup: formData.bloodGroup,
          contactNumber: formData.contactNumber,
          email: formData.email,
          address: formData.address,
          dateOfBirth: formData.dateOfBirth,
          medicalHistory: formData.medicalHistory || undefined,
          currentSymptoms: formData.currentSymptoms || undefined,
        };

        const response = await fetch('/api/patients/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(patientData),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Failed to create patient');
        }

        const result = await response.json();
        
        // Reset form
        setFormData({
          fullName: "",
          age: "",
          gender: "",
          contactNumber: "",
          email: "",
          address: "",
          dateOfBirth: "",
          bloodGroup: "",
          medicalHistory: "",
          currentSymptoms: "",
        });
        setErrors({});
        setTouched({});
        setSubmitAttempted(false);
        
        // Show success message
        alert('Patient registered successfully!');
        onClose();
      } catch (error) {
        console.error('Registration error:', error);
        alert(error instanceof Error ? error.message : 'Failed to register patient');
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-[95vw] sm:max-w-[90vw] md:max-w-[85vw] lg:max-w-[80vw] max-h-[95vh] sm:max-h-[90vh] md:max-h-[85vh] lg:max-h-[80vh] overflow-hidden rounded-2xl p-0 border-0 shadow-2xl flex flex-col">
        <div className="text-black  px-4 sm:px-6 py-4 sm:py-6 rounded-t-2xl shrink-0">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-lg sm:text-2xl font-bold text-black">
              Patient Registration
            </DialogTitle>
            <DialogDescription className="text-black text-xs sm:text-sm">
              Please fill out your details carefully. All fields marked with
              <span className="text-red-500 font-semibold"> * </span>
              are required.
            </DialogDescription>
          </DialogHeader>
        </div>

        <CardContent className="flex-1 overflow-y-auto px-3 sm:px-6 py-3 sm:py-5">
          <div className="space-y-3 sm:space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* LEFT COLUMN */}
              {/* Personal Information Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b-2 border-gray-200">
                  <div className="w-1 h-5 bg-blue-600 rounded-full"></div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">
                    Personal Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Full Name<span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      placeholder="Enter full name"
                      value={formData.fullName}
                      onChange={(e) => handleChange("fullName", e.target.value)}
                      onBlur={() => handleBlur("fullName")}
                      className={errors.fullName ? "border-red-500" : ""}
                    />
                    {errors.fullName && (
                      <p className="text-xs text-red-500 font-medium">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Age<span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      type="number"
                      placeholder="Age"
                      value={formData.age}
                      onChange={(e) => handleChange("age", e.target.value)}
                      onBlur={() => handleBlur("age")}
                      className={errors.age ? "border-red-500" : ""}
                    />
                    {errors.age && (
                      <p className="text-xs text-red-500 font-medium">
                        {errors.age}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Gender<span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Select
                      value={formData.gender}
                      onValueChange={(value) => handleChange("gender", value)}
                    >
                      <SelectTrigger
                        className={errors.gender ? "border-red-500" : ""}
                      >
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.gender && (
                      <p className="text-xs text-red-500 font-medium">
                        {errors.gender}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs font-semibold">
                      Date of Birth<span className="text-red-500 ml-1">*</span>
                    </Label>
                    <Input
                      type="date"
                      value={formData.dateOfBirth}
                      onChange={(e) =>
                        handleChange("dateOfBirth", e.target.value)
                      }
                      onBlur={() => handleBlur("dateOfBirth")}
                      className={errors.dateOfBirth ? "border-red-500" : ""}
                    />
                    {errors.dateOfBirth && (
                      <p className="text-xs text-red-500 font-medium">
                        {errors.dateOfBirth}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN */}
              {/* Contact Details Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b-2 border-gray-200">
                  <div className="w-1 h-5 bg-blue-600 rounded-full"></div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">
                    Contact Information
                  </h2>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Contact Number<span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Input
                    type="tel"
                    placeholder="Enter phone number"
                    value={formData.contactNumber}
                    onChange={(e) =>
                      handleChange("contactNumber", e.target.value)
                    }
                    onBlur={() => handleBlur("contactNumber")}
                    className={errors.contactNumber ? "border-red-500" : ""}
                  />
                  {errors.contactNumber && (
                    <p className="text-xs text-red-500 font-medium">
                      {errors.contactNumber}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Email<span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Input
                    type="email"
                    placeholder="Enter email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    onBlur={() => handleBlur("email")}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && (
                    <p className="text-xs text-red-500 font-medium">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Address<span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Textarea
                    placeholder="Enter address"
                    rows={5}
                    value={formData.address}
                    onChange={(e) => handleChange("address", e.target.value)}
                    onBlur={() => handleBlur("address")}
                    className={errors.address ? "border-red-500" : ""}
                  />
                  {errors.address && (
                    <p className="text-xs text-red-500 font-medium">
                      {errors.address}
                    </p>
                  )}
                </div>
              </div>

              {/* Medical Information Section */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2 border-b-2 border-gray-200">
                  <div className="w-1 h-5 bg-blue-600 rounded-full"></div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">
                    Medical Information
                  </h2>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Blood Group<span className="text-red-500 ml-1">*</span>
                  </Label>
                  <Select
                    value={formData.bloodGroup}
                    onValueChange={(value) => handleChange("bloodGroup", value)}
                  >
                    <SelectTrigger
                      className={errors.bloodGroup ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Select Blood Group" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.bloodGroup && (
                    <p className="text-xs text-red-500 font-medium">
                      {errors.bloodGroup}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Medical History
                  </Label>
                  <Textarea
                    placeholder="Describe past medical conditions"
                    rows={2}
                    value={formData.medicalHistory}
                    onChange={(e) =>
                      handleChange("medicalHistory", e.target.value)
                    }
                    className="resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">
                    Current Symptoms
                  </Label>
                  <Textarea
                    placeholder="Describe current symptoms"
                    rows={2}
                    value={formData.currentSymptoms}
                    onChange={(e) =>
                      handleChange("currentSymptoms", e.target.value)
                    }
                    className="resize-none"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>

        <div className="flex justify-end gap-2 sm:gap-3 px-3 sm:px-6 py-3 sm:py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl flex-shrink-0">
          <Button
            type="button"
            onClick={onClose}
            variant="outline"
            className="px-3 sm:px-5 py-2 text-xs sm:text-sm"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="px-4 sm:px-6 py-2 bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm"
          >
            {isSubmitting ? 'Registering...' : 'Submit'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
