'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Calendar, Clock, User, Phone, Mail, MapPin,
  Heart, AlertCircle, CheckCircle2, CreditCard,
  ChevronDown, Timer, ShieldCheck, PenTool, Lock, UploadCloud
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { createBooking } from '@/actions/createBooking';
import { BrandLogo } from '@/components/BrandLogo';

// --- Utility for Tailwind ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Validation Schema ---
const bookingSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phoneNumber: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  homeAddress: z.string().min(5, "Address is required"),
  age: z.coerce.number().min(18, "Must be 18+").max(120, "Invalid age"),
  gender: z.enum(["female", "male", "other"] as const),

  preferredDate: z.string().min(1, "Date is required"),
  preferredTime: z.string().min(1, "Time is required"),
  massageType: z.enum(["swedish", "deep-tissue", "sports", "relaxation", "prenatal", "other"] as const),
  duration: z.enum(["30", "60", "90", "120"] as const),
  location: z.enum(["studio", "client-home", "hotel", "other"] as const),

  // Health Info
  medicalCondition: z.enum(["yes", "no"] as const),
  medicalDetails: z.string().optional(),
  pregnant: z.enum(["yes", "no"] as const),
  allergies: z.string().optional(),

  // Special Requests
  focusAreas: z.string().optional(),

  // Payment Info
  sessionFee: z.coerce.number().min(1, "Fee is required"),
  paymentMethod: z.string().min(1, "Payment method is required"),
  paymentStatus: z.enum(["paid", "not-paid"] as const),

  // Security Deposit (New Fields)
  depositPaymentMethod: z.string().min(1, "Payment method is required"),
  depositRefundDetails: z.string().min(5, "Refund details required"),

  // Consent
  consent: z.literal(true, { error: "You must consent to proceed" }),
  signature: z.string().min(2, "Signature is required"),
}).refine((data) => {
  if (data.medicalCondition === "yes" && !data.medicalDetails) {
    return false;
  }
  return true;
}, {
  message: "Please provide medical condition details",
  path: ["medicalDetails"],
});

type BookingFormValues = z.infer<typeof bookingSchema>;

// --- Components ---

const Card = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("bg-white/80 backdrop-blur-sm shadow-xl shadow-slate-200/50 rounded-xl border border-white/50 p-6 md:p-8 hover:shadow-2xl transition-all duration-300", className)}>
    {children}
  </div>
);

const Label = ({ children, htmlFor, className }: { children: React.ReactNode; htmlFor?: string; className?: string }) => (
  <label htmlFor={htmlFor} className={cn("block text-sm font-medium text-slate-700 mb-1.5 ml-1", className)}>
    {children}
  </label>
);

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { error?: string, icon?: React.ElementType }>(
  ({ className, error, icon: Icon, ...props }, ref) => (
    <div className="relative group">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sage-600 transition-colors">
          <Icon size={18} />
        </div>
      )}
      <input
        ref={ref}
        className={cn(
          "w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 placeholder:text-slate-400 transition-all duration-200",
          "focus:outline-none focus:ring-2 focus:ring-sage-400/50 focus:border-sage-400",
          "hover:border-sage-300",
          Icon && "pl-10",
          error && "border-red-300 focus:border-red-400 focus:ring-red-200 bg-red-50/30",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {error}</p>}
    </div>
  )
);
Input.displayName = "Input";

const TextArea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: string }>(
  ({ className, error, ...props }, ref) => (
    <div className="group">
      <textarea
        ref={ref}
        className={cn(
          "w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-800 placeholder:text-slate-400 transition-all duration-200",
          "focus:outline-none focus:ring-2 focus:ring-sage-400/50 focus:border-sage-400",
          "min-h-[100px] resize-y",
          error && "border-red-300 focus:border-red-400 focus:ring-red-200 bg-red-50/30",
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-500 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {error}</p>}
    </div>
  )
);
TextArea.displayName = "TextArea";

const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { error?: string, icon?: React.ElementType }>(
  ({ className, children, error, icon: Icon, ...props }, ref) => (
    <div className="relative group">
      {Icon && (
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-sage-600 transition-colors pointer-events-none">
          <Icon size={18} />
        </div>
      )}
      <select
        ref={ref}
        className={cn(
          "w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-800 appearance-none transition-all duration-200",
          "focus:outline-none focus:ring-2 focus:ring-sage-400/50 focus:border-sage-400",
          "hover:border-sage-300 cursor-pointer",
          Icon && "pl-10",
          error && "border-red-300 focus:border-red-400 focus:ring-red-200 bg-red-50/30",
          className
        )}
        {...props}
      >
        {children}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none group-hover:text-slate-600 transition-colors">
        <ChevronDown size={16} />
      </div>
      {error && <p className="mt-1 text-xs text-red-500 ml-1 flex items-center gap-1"><AlertCircle size={12} /> {error}</p>}
    </div>
  )
);
Select.displayName = "Select";

const RadioCard = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { label: string }>(
  ({ className, label, ...props }, ref) => (
    <label className={cn(
      "relative flex items-center p-3 rounded-lg border cursor-pointer transition-all duration-200",
      "hover:bg-sage-50 hover:border-sage-300",
      "has-[:checked]:bg-sage-100/50 has-[:checked]:border-sage-500 has-[:checked]:ring-1 has-[:checked]:ring-sage-500",
      "bg-slate-50 border-slate-200",
      className
    )}>
      <input type="radio" ref={ref} className="hidden peer" {...props} />
      <div className="w-4 h-4 rounded-full border border-slate-400 peer-checked:border-sage-600 peer-checked:bg-sage-600 flex items-center justify-center mr-3 transition-all">
        <div className="w-1.5 h-1.5 bg-white rounded-full opacity-0 peer-checked:opacity-100" />
      </div>
      <span className="text-sm font-medium text-slate-700">{label}</span>
    </label>
  )
);
RadioCard.displayName = "RadioCard";

const SectionTitle = ({ children, icon: Icon }: { children: React.ReactNode; icon?: React.ElementType }) => (
  <h2 className="text-xl font-semibold text-slate-800 mb-6 flex items-center gap-2 border-b border-slate-100 pb-2">
    {Icon && <Icon className="text-sage-600" size={24} />}
    {children}
  </h2>
);

// --- Main Page Component ---

export default function BookingPage() {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid, isSubmitting },
  } = useForm<BookingFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(bookingSchema) as any,
    mode: "onBlur",
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      email: "",
      homeAddress: "",
      age: 18,
      gender: "female",
      preferredDate: "",
      preferredTime: "",
      massageType: "swedish",
      duration: "60",
      location: "studio",
      medicalCondition: "no",
      medicalDetails: "",
      pregnant: "no",
      allergies: "",
      focusAreas: "",
      sessionFee: 0,
      paymentMethod: "",
      paymentStatus: "not-paid",
      depositPaymentMethod: "",
      depositRefundDetails: "",
      consent: true,
      signature: ""
    }
  });

  const medicalCondition = watch("medicalCondition");

  const onSubmit = async (data: BookingFormValues) => {
    setErrorMessage(null);

    // Validate if file is selected
    if (!selectedFile) {
      setErrorMessage("Please upload a proof of payment for the security deposit.");
      window.scrollTo({ top: 400, behavior: 'smooth' }); // Scroll near the upload area roughly
      return;
    }

    try {
      const formData = new FormData();
      // Append all text fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value.toString());
        }
      });
      // Append file
      formData.append('depositProofImage', selectedFile);

      // Call Server Action
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await createBooking(formData as any);

      if (result.success) {
        setIsSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setErrorMessage(result.message || "Something went wrong. Please try again.");
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (error) {
      console.error("Submission error:", error);
      setErrorMessage("An unexpected error occurred. Please try again.");
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center py-12">
          <div className="w-20 h-20 bg-sage-100 rounded-full flex items-center justify-center mx-auto mb-6 text-sage-600 animate-in zoom-in duration-500">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800 mb-2">Booking Confirmed!</h2>
          <p className="text-slate-600 mb-8">Thank you for your booking. We look forward to seeing you at your session.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-sage-600 text-white rounded-full font-medium shadow-lg shadow-sage-200 hover:bg-sage-700 transition-all transform hover:-translate-y-0.5"
          >
            Book Another Session
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">

        {errorMessage && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded relative mb-4 animate-pulse">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{errorMessage}</span>
          </div>
        )}

        {/* Header / Brand Info */}
        <div className="text-center space-y-4 mb-10">
          <div className="flex justify-center">
            <BrandLogo size={64} className="shadow-lg shadow-sage-200/70 rounded-2xl" />
          </div>
          <div className="inline-block p-1 px-3 rounded-full bg-sage-100 text-sage-700 text-xs font-semibold tracking-wider uppercase mb-2">
            Professional Massage Therapy
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 tracking-tight">
            Caroline <span className="text-sage-600">Touch</span>
          </h1>
          <p className="text-lg text-slate-600 font-light max-w-xl mx-auto">
            Book your path to relaxation and wellness. Use the form below to schedule your next session.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">

          {/* Client Information */}
          <Card>
            <SectionTitle icon={User}>Client Information</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="e.g. Jane Doe"
                  icon={User}
                  error={errors.fullName?.message}
                  {...register("fullName")}
                />
              </div>

              <div>
                <Label htmlFor="phoneNumber">Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  placeholder="e.g. +17045550100"
                  icon={Phone}
                  error={errors.phoneNumber?.message}
                  {...register("phoneNumber")}
                />
              </div>

              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="e.g. jane@example.com"
                  icon={Mail}
                  error={errors.email?.message}
                  {...register("email")}
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="homeAddress">Address</Label>
                <Input
                  id="homeAddress"
                  placeholder="e.g. 440 Tyvola Rd, Charlotte, NC 28217"
                  icon={MapPin}
                  error={errors.homeAddress?.message}
                  {...register("homeAddress")}
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    min="18"
                    placeholder="25"
                    error={errors.age?.message}
                    {...register("age")}
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    id="gender"
                    error={errors.gender?.message}
                    {...register("gender")}
                    defaultValue=""
                  >
                    <option value="" disabled>Select</option>
                    <option value="female">Female</option>
                    <option value="male">Male</option>
                    <option value="other">Other</option>
                  </Select>
                </div>
              </div>
            </div>
          </Card>

          {/* Session Details */}
          <Card>
            <SectionTitle icon={Calendar}>Session Details</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="preferredDate">Preferred Date</Label>
                <Input
                  id="preferredDate"
                  type="date"
                  error={errors.preferredDate?.message}
                  {...register("preferredDate")}
                />
              </div>

              <div>
                <Label htmlFor="preferredTime">Preferred Time</Label>
                <Input
                  id="preferredTime"
                  type="time"
                  error={errors.preferredTime?.message}
                  {...register("preferredTime")}
                />
              </div>

              <div className="md:col-span-2">
                <Label>Type of Massage</Label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                  {[
                    ['swedish', 'Swedish'],
                    ['deep-tissue', 'Deep Tissue'],
                    ['sports', 'Sports'],
                    ['relaxation', 'Relaxation'],
                    ['prenatal', 'Prenatal'],
                    ['other', 'Other']
                  ].map(([value, label]) => (
                    <RadioCard
                      key={value}
                      label={label}
                      value={value}
                      {...register("massageType")}
                    />
                  ))}
                </div>
                {errors.massageType && <p className="mt-1 text-xs text-red-500 ml-1">{errors.massageType.message}</p>}
              </div>

              <div className="md:col-span-2">
                <Label>Duration</Label>
                <div className="flex flex-wrap gap-4 mt-2">
                  {['30', '60', '90', '120'].map((mins) => (
                    <label key={mins} className="cursor-pointer group">
                      <input
                        type="radio"
                        value={mins}
                        className="peer sr-only"
                        {...register("duration")}
                      />
                      <div className="px-6 py-2 rounded-full border border-slate-200 bg-slate-50 text-slate-600 peer-checked:bg-sage-600 peer-checked:text-white peer-checked:border-sage-600 peer-checked:shadow-lg peer-checked:shadow-sage-200 transition-all duration-200 hover:border-sage-300">
                        {mins} Mins
                      </div>
                    </label>
                  ))}
                </div>
                {errors.duration && <p className="mt-1 text-xs text-red-500 ml-1">{errors.duration.message}</p>}
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="location">Location</Label>
                <Select
                  id="location"
                  icon={MapPin}
                  error={errors.location?.message}
                  {...register("location")}
                >
                  <option value="studio">Studio</option>
                  <option value="client-home">Client's Home</option>
                  <option value="hotel">Hotel / Office</option>
                  <option value="other">Other</option>
                </Select>
              </div>
            </div>
          </Card>

          {/* Health Information */}
          <Card>
            <SectionTitle icon={Heart}>Health Information</SectionTitle>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label>Do you have any medical conditions?</Label>
                  <div className="flex gap-6 mt-2">
                    <RadioCard label="No" value="no" {...register("medicalCondition")} />
                    <RadioCard label="Yes" value="yes" {...register("medicalCondition")} />
                  </div>
                </div>

                <div>
                  <Label>Are you pregnant?</Label>
                  <div className="flex gap-6 mt-2">
                    <RadioCard label="No" value="no" {...register("pregnant")} />
                    <RadioCard label="Yes" value="yes" {...register("pregnant")} />
                  </div>
                </div>
              </div>

              {medicalCondition === 'yes' && (
                <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                  <Label htmlFor="medicalDetails">Please provide details</Label>
                  <TextArea
                    id="medicalDetails"
                    placeholder="Describe your condition..."
                    error={errors.medicalDetails?.message}
                    {...register("medicalDetails")}
                  />
                </div>
              )}

              <div>
                <Label htmlFor="allergies">Allergies or Injuries?</Label>
                <TextArea
                  id="allergies"
                  placeholder="List any allergies (e.g. oils) or recent injuries..."
                  {...register("allergies")}
                />
              </div>
            </div>
          </Card>

          {/* Special Requests */}
          <Card>
            <SectionTitle icon={PenTool}>Special Requests</SectionTitle>
            <div>
              <Label htmlFor="focusAreas">Focus Areas / Notes</Label>
              <TextArea
                id="focusAreas"
                placeholder="Any specific areas you want focused on? (e.g. Lower back, Neck)"
                {...register("focusAreas")}
              />
            </div>
          </Card>

          {/* Payment Information */}
          <Card>
            <SectionTitle icon={CreditCard}>Payment Information</SectionTitle>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="sessionFee">Session Fee</Label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">₦</div>
                  <Input
                    id="sessionFee"
                    type="number"
                    placeholder="0.00"
                    className="pl-8"
                    error={errors.sessionFee?.message}
                    {...register("sessionFee")}
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="paymentMethod">Payment Method</Label>
                <Input
                  id="paymentMethod"
                  placeholder="Enter payment method"
                  error={errors.paymentMethod?.message}
                  {...register("paymentMethod")}
                />
              </div>

              <div className="md:col-span-2">
                <Label>Payment Status</Label>
                <div className="flex gap-4 mt-2">
                  <RadioCard label="Not Paid" value="not-paid" {...register("paymentStatus")} />
                  <RadioCard label="Paid" value="paid" {...register("paymentStatus")} />
                </div>
                {errors.paymentStatus && <p className="mt-1 text-xs text-red-500 ml-1">{errors.paymentStatus.message}</p>}
              </div>
            </div>
          </Card>

          {/* Security Verification */}
          <Card className="bg-sky-50 border border-sky-100 shadow-sky-100">
            <h2 className="text-xl font-bold text-sky-900 mb-6 flex items-center gap-2 border-b border-sky-200 pb-2">
              <ShieldCheck className="text-sky-600" size={24} />
              Safety Verification
            </h2>

            <div className="bg-white p-4 rounded-lg border border-sky-100 mb-6 flex items-start gap-3 shadow-sm">
              <Lock className="text-sky-500 shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-slate-600 leading-relaxed">
                <span className="font-semibold text-slate-800 block mb-1">Refundable Security Deposit Required</span>
                For the safety of our therapists, a <span className="font-bold text-sky-700">$500 security deposit</span> is required.
                This is 100% refundable immediately after your session.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="depositPaymentMethod">Deposit Payment Method</Label>
                <Input
                  id="depositPaymentMethod"
                  placeholder="Enter payment method used"
                  error={errors.depositPaymentMethod?.message}
                  {...register("depositPaymentMethod")}
                />
              </div>

              <div>
                <Label htmlFor="proofImage">Upload Payment Screenshot</Label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <UploadCloud size={18} />
                  </div>
                  <input
                    id="proofImage"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className={cn(
                      "block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-100 file:text-sky-700 hover:file:bg-sky-200 pl-10 border border-slate-200 rounded-lg bg-white",
                      !selectedFile && "cursor-pointer"
                    )}
                  />
                </div>
                {!selectedFile && <p className="text-xs text-red-500 mt-1 ml-1">Proof of payment is required</p>}
                {selectedFile && <p className="text-xs text-emerald-600 mt-1 ml-1 flex items-center gap-1"><CheckCircle2 size={12} /> File selected: {selectedFile.name}</p>}
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="depositRefundDetails">Refund Details</Label>
                <TextArea
                  id="depositRefundDetails"
                  className="bg-white border-sky-100 focus:ring-sky-200 focus:border-sky-400"
                  error={errors.depositRefundDetails?.message}
                  {...register("depositRefundDetails")}
                />
              </div>
            </div>
          </Card>

          {/* Cancellation Policy & Consent */}
          <Card className="bg-sage-50/50 border-sage-100">
            <SectionTitle icon={ShieldCheck}>Consent & Policy</SectionTitle>

            <div className="bg-white p-4 rounded-lg border border-sage-100 mb-6 text-sm text-slate-600 leading-relaxed shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-2 flex items-center gap-2">
                <Timer size={16} className="text-sage-600" /> Cancellation Policy
              </h3>
              Please give at least <span className="font-semibold text-sage-700">24 hours notice</span> for cancellations or rescheduling to avoid being charged a cancellation fee.
            </div>

            <div className="space-y-6">
              <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-white transition-colors cursor-pointer group">
                <input
                  type="checkbox"
                  className="mt-1 w-5 h-5 text-sage-600 rounded border-slate-300 focus:ring-sage-500"
                  {...register("consent")}
                />
                <span className="text-sm text-slate-700 leading-relaxed group-hover:text-slate-900">
                  I confirm that the information provided is correct and I consent to receive massage therapy. I understand that massage therapy is not a substitute for medical examination or diagnosis.
                </span>
              </label>
              {errors.consent && <p className="text-xs text-red-500 ml-1">{errors.consent.message}</p>}

              <div>
                <Label htmlFor="signature">Signature (Type Full Name)</Label>
                <Input
                  id="signature"
                  placeholder="Type your name to sign"
                  className="font-script text-lg"
                  error={errors.signature?.message}
                  {...register("signature")}
                />
              </div>
            </div>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-center pt-6">
            <button
              type="submit"
              disabled={isSubmitting || !isValid || !selectedFile}
              className={cn(
                "w-full md:w-auto px-12 py-4 bg-sage-600 text-white rounded-xl font-semibold text-lg shadow-lg shadow-sage-200 transition-all duration-300 transform",
                "hover:bg-sage-700 hover:-translate-y-1 hover:shadow-xl hover:shadow-sage-300",
                "disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none",
                "flex items-center justify-center gap-2"
              )}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Confirm Booking <CheckCircle2 size={20} />
                </>
              )}
            </button>
          </div>

        </form>

        <footer className="text-center text-slate-400 text-sm py-8">
          &copy; {new Date().getFullYear()} Caroline Touch. All rights reserved.
        </footer>
      </div>
    </div>
  );
}
