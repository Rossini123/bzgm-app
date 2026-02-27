import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Film, Check, Calendar as CalendarIcon, User, CreditCard, Clock, ImagePlus, X, Link2, Users, Building2, Upload } from "lucide-react";
import { useUpload } from "@/hooks/use-upload";
import { format, isSameDay } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { useLanguage } from "@/i18n/LanguageContext";
import { useSiteContent } from "@/hooks/useSiteContent";

interface TimeSlot {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  isAvailable: number;
}

const formSchema = z.object({
  serviceType: z.enum(["videography", "photography", "both", "collaboration"]),
  date: z.date(),
  package: z.enum(["basic", "standard", "premium"]),
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  details: z.string().optional(),
});

export default function BookingForm() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<any>({});
  const [bookingId, setBookingId] = useState<string>("");
  const { t } = useLanguage();
  
  const steps = [
    { id: 1, title: t.booking.stepService, icon: <Camera size={18} /> },
    { id: 2, title: t.booking.stepDate, icon: <CalendarIcon size={18} /> },
    { id: 3, title: t.booking.stepPackage, icon: <Film size={18} /> },
    { id: 4, title: t.booking.stepDetails, icon: <User size={18} /> },
    { id: 5, title: t.booking.stepConfirm, icon: <CreditCard size={18} /> },
  ];
  
  const bookingMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: data.name,
          email: data.email,
          phone: data.phone,
          serviceType: data.serviceType,
          projectDate: data.date,
          package: data.package,
          details: data.details || "",
          amount: getPackagePrice(data.package, data.serviceType),
          timeSlotId: data.timeSlotId || null,
          inspirationLinks: JSON.stringify(data.inspirationLinks || []),
          inspirationImages: JSON.stringify(data.inspirationImages || []),
          inspirationNotes: data.inspirationNotes || "",
        }),
      });
      if (!response.ok) throw new Error("Failed to create booking");
      return response.json();
    },
    onSuccess: (data) => {
      setBookingId(data.id);
      setStep(6);
    },
  });
  
  const handleNext = (data: any) => {
    setFormData({ ...formData, ...data });
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleConfirm = () => {
    bookingMutation.mutate(formData);
  };
  
  const getPackagePrice = (pkg: string, serviceType?: string) => {
    if (serviceType === "collaboration" || serviceType === "partnership") {
      return "$0";
    }
    const prices: Record<string, string> = {
      basic: "$1,500",
      standard: "$3,000",
      premium: "$6,000",
    };
    return prices[pkg] || "$1,500";
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Progress Bar - Hide on Success Step */}
      {step < 6 && (
        <div className="mb-12">
          <div className="flex justify-between items-center relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-white/10 w-full z-0"></div>
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-primary z-0 transition-all duration-500 ease-in-out" 
              style={{ width: `${((step - 1) / (steps.length - 1)) * 100}%` }}
            ></div>
            
            {steps.map((s) => (
              <div key={s.id} className="relative z-10 flex flex-col items-center gap-2">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${
                    step >= s.id 
                      ? "bg-primary border-primary text-black" 
                      : "bg-background border-white/20 text-muted-foreground"
                  }`}
                >
                  {step > s.id ? <Check size={20} /> : s.icon}
                </div>
                <span className={`text-xs uppercase tracking-wider font-medium ${step >= s.id ? "text-primary" : "text-muted-foreground"}`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-card border border-white/10 rounded-xl p-6 md:p-10 shadow-2xl backdrop-blur-sm">
        <AnimatePresence mode="wait">
          {step === 1 && <StepService onNext={handleNext} defaultValue={formData.serviceType} key="step1" />}
          {step === 2 && <StepDate onNext={handleNext} onBack={handleBack} defaultValue={formData.date} defaultTimeSlot={formData.timeSlotId} key="step2" />}
          {step === 3 && <StepPackage onNext={handleNext} onBack={handleBack} defaultValue={formData.package} key="step3" />}
          {step === 4 && <StepDetails onNext={handleNext} onBack={handleBack} defaultValues={formData} key="step4" />}
          {step === 5 && <StepSummary formData={formData} onBack={handleBack} onConfirm={handleConfirm} isLoading={bookingMutation.isPending} key="step5" />}
          {step === 6 && <StepSuccess formData={formData} bookingId={bookingId} key="step6" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

function StepService({ onNext, defaultValue }: any) {
  const [selected, setSelected] = useState(defaultValue || "videography");
  const { t } = useLanguage();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-2xl font-serif font-bold mb-2">{t.booking.selectService}</h2>
        <p className="text-muted-foreground">Select the primary focus for your project.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { id: "videography", title: t.services.videography, icon: <Film className="w-8 h-8 mb-4 text-primary" />, description: "Professional video production" },
          { id: "photography", title: t.services.photography, icon: <Camera className="w-8 h-8 mb-4 text-primary" />, description: "Stunning photo sessions" },
          { id: "both", title: t.services.both, icon: <div className="flex gap-2 mb-4 justify-center text-primary"><Film /><Camera /></div>, description: "Complete media coverage" },
          { id: "collaboration", title: t.services?.collaboration || "Collaboration", icon: <Users className="w-8 h-8 mb-4 text-primary" />, description: "One-time creative partnership", badge: "No Deposit" },
          { id: "partnership", title: "Long-term Partnership", icon: <Building2 className="w-8 h-8 mb-4 text-primary" />, description: "Schools, hotels, venues & companies - Regular event coverage", badge: "No Deposit" }
        ].map((option) => (
          <div 
            key={option.id}
            onClick={() => setSelected(option.id)}
            className={`cursor-pointer rounded-lg border-2 p-6 text-center transition-all duration-200 hover:bg-white/5 ${
              selected === option.id ? "border-primary bg-primary/10" : "border-white/10"
            }`}
            data-testid={`service-option-${option.id}`}
          >
            <div className="flex justify-center">{option.icon}</div>
            <h3 className="font-bold text-lg mb-2">{option.title}</h3>
            {option.badge && (
              <Badge className="bg-green-500/20 text-green-400 mb-2" data-testid={`badge-${option.id}`}>{option.badge}</Badge>
            )}
            <p className="text-sm text-muted-foreground">{option.description}</p>
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={() => onNext({ serviceType: selected })} size="lg">{t.booking.next}</Button>
      </div>
    </motion.div>
  );
}

function StepDate({ onNext, onBack, defaultValue, defaultTimeSlot }: any) {
  const [date, setDate] = useState<Date | undefined>(defaultValue);
  const [selectedSlot, setSelectedSlot] = useState<string | undefined>(defaultTimeSlot);
  const { t } = useLanguage();

  const { data: timeSlots = [] } = useQuery<TimeSlot[]>({
    queryKey: ["/api/time-slots"],
  });

  const slotsForDate = date 
    ? timeSlots.filter(slot => isSameDay(new Date(slot.date), date))
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-2xl font-serif font-bold mb-2">{t.booking.selectDate}</h2>
        <p className="text-muted-foreground">Select a date and available time slot.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-black/40 p-4 rounded-lg border border-white/10">
          <Calendar
            mode="single"
            selected={date}
            onSelect={(d) => {
              setDate(d);
              setSelectedSlot(undefined);
            }}
            className="rounded-md border border-white/10"
            disabled={(d) => d < new Date()}
          />
        </div>

        <div className="bg-black/40 p-4 rounded-lg border border-white/10">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Clock size={18} className="text-primary" />
            {t.booking.availableSlots}
          </h3>
          {!date ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              {t.booking.selectDateFirst}
            </p>
          ) : slotsForDate.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground text-sm mb-2">{t.booking.noSlots}</p>
              <p className="text-xs text-muted-foreground">We'll contact you to arrange a time</p>
            </div>
          ) : (
            <div className="space-y-2">
              {slotsForDate.map((slot) => (
                <div
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot.id)}
                  className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedSlot === slot.id 
                      ? "border-primary bg-primary/10" 
                      : "border-white/10 hover:border-white/30"
                  }`}
                  data-testid={`time-slot-${slot.id}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{slot.startTime} - {slot.endTime}</span>
                    {selectedSlot === slot.id && (
                      <Check size={16} className="text-primary" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between w-full">
        <Button variant="outline" onClick={onBack}>{t.booking.back}</Button>
        <Button 
          onClick={() => onNext({ date, timeSlotId: selectedSlot })} 
          disabled={!date} 
          size="lg"
        >
          {t.booking.next}
        </Button>
      </div>
    </motion.div>
  );
}

function StepPackage({ onNext, onBack, defaultValue }: any) {
  const [selected, setSelected] = useState(defaultValue || "standard");
  const { t } = useLanguage();
  const { getContent } = useSiteContent();

  const parseFeatures = (jsonStr: string, fallback: string[]): string[] => {
    try {
      return JSON.parse(jsonStr);
    } catch {
      return fallback;
    }
  };

  const packages = [
    { 
      id: "basic", 
      title: t.packages.basic, 
      price: getContent("package_basic_price", "$1,500+"), 
      features: parseFeatures(getContent("package_basic_features", ""), ["4 Hours Coverage", "1 Videographer", "Highlight Reel (3min)", "Digital Delivery"])
    },
    { 
      id: "standard", 
      title: t.packages.standard, 
      price: getContent("package_standard_price", "$3,200+"), 
      features: parseFeatures(getContent("package_standard_features", ""), ["8 Hours Coverage", "2 Videographers", "Feature Film (8min)", "Drone Coverage", "Raw Footage"])
    },
    { 
      id: "premium", 
      title: t.packages.premium, 
      price: getContent("package_premium_price", "$5,500+"), 
      features: parseFeatures(getContent("package_premium_features", ""), ["Full Day Coverage", "3 Person Crew", "Documentary Film", "Teaser Trailer", "Priority Editing"])
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-2xl font-serif font-bold mb-2">{t.booking.selectPackage}</h2>
        <p className="text-muted-foreground">Choose the level of coverage that suits you.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div 
            key={pkg.id}
            onClick={() => setSelected(pkg.id)}
            className={`cursor-pointer rounded-lg border-2 p-6 transition-all duration-200 hover:bg-white/5 relative flex flex-col ${
              selected === pkg.id ? "border-primary bg-primary/10 transform scale-105 shadow-xl shadow-primary/10" : "border-white/10"
            }`}
          >
            {selected === pkg.id && <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-black text-xs font-bold px-3 py-1 rounded-full uppercase">Selected</div>}
            <h3 className="font-serif font-bold text-xl mb-1">{pkg.title}</h3>
            <p className="text-primary font-bold text-2xl mb-6">{pkg.price}</p>
            <ul className="space-y-3 mb-8 flex-grow">
              {pkg.features.map((f, i) => (
                <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                  <Check className="w-4 h-4 text-primary" /> {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="flex justify-between w-full">
        <Button variant="outline" onClick={onBack}>{t.booking.back}</Button>
        <Button onClick={() => onNext({ package: selected })} size="lg">{t.booking.next}</Button>
      </div>
    </motion.div>
  );
}

function StepDetails({ onNext, onBack, defaultValues }: any) {
  const [formData, setFormData] = useState({
    name: defaultValues.name || "",
    email: defaultValues.email || "",
    phone: defaultValues.phone || "",
    details: defaultValues.details || "",
    inspirationNotes: defaultValues.inspirationNotes || "",
  });
  const [inspirationLinks, setInspirationLinks] = useState<string[]>(defaultValues.inspirationLinks || []);
  const [inspirationImages, setInspirationImages] = useState<string[]>(defaultValues.inspirationImages || []);
  const [newLink, setNewLink] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const { t } = useLanguage();
  
  const { uploadFile, isUploading } = useUpload({
    onSuccess: (response) => {
      const publicUrl = `/api/uploads/public/${response.objectPath.split('/').pop()}`;
      setInspirationImages(prev => [...prev, publicUrl]);
    },
  });

  const handleChange = (e: any) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const addInspirationLink = () => {
    if (newLink && (newLink.startsWith("http://") || newLink.startsWith("https://"))) {
      setInspirationLinks([...inspirationLinks, newLink]);
      setNewLink("");
    }
  };

  const removeLink = (index: number) => {
    setInspirationLinks(inspirationLinks.filter((_, i) => i !== index));
  };
  
  const removeImage = (index: number) => {
    setInspirationImages(inspirationImages.filter((_, i) => i !== index));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'));
    for (const file of files) {
      await uploadFile(file);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    for (const file of files) {
      await uploadFile(file);
    }
  };

  const isValid = formData.name && formData.email && formData.phone;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8 max-w-2xl mx-auto"
    >
      <div className="text-center">
        <h2 className="text-2xl font-serif font-bold mb-2">{t.booking.contactDetails}</h2>
        <p className="text-muted-foreground">Tell us about yourself and share your inspiration.</p>
      </div>

      <div className="space-y-4">
        <div>
          <Label>{t.booking.fullName}</Label>
          <Input name="name" value={formData.name} onChange={handleChange} placeholder="John Doe" data-testid="input-name" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>{t.booking.email}</Label>
            <Input name="email" value={formData.email} onChange={handleChange} placeholder="john@example.com" data-testid="input-email" />
          </div>
          <div>
            <Label>{t.booking.phone}</Label>
            <Input name="phone" value={formData.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" data-testid="input-phone" />
          </div>
        </div>
        <div>
          <Label>{t.booking.projectDetails}</Label>
          <textarea 
            name="details"
            value={formData.details}
            onChange={handleChange}
            className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            placeholder="Tell us more about your project..."
            data-testid="input-details"
          />
        </div>

        <div className="pt-4 border-t border-white/10">
          <Label className="flex items-center gap-2 mb-3">
            <ImagePlus size={18} className="text-primary" />
            {t.booking.inspiration}
          </Label>
          <p className="text-sm text-muted-foreground mb-4">
            {t.booking.inspirationDesc}
          </p>
          
          <div className="flex gap-2 mb-3">
            <Input
              value={newLink}
              onChange={(e) => setNewLink(e.target.value)}
              placeholder="https://pinterest.com/... or https://instagram.com/..."
              className="flex-1"
              data-testid="input-inspiration-link"
            />
            <Button 
              type="button" 
              variant="outline" 
              onClick={addInspirationLink}
              disabled={!newLink}
              data-testid="button-add-link"
            >
              <Link2 size={16} className="mr-1" /> Add
            </Button>
          </div>

          {inspirationLinks.length > 0 && (
            <div className="space-y-2 mb-4">
              {inspirationLinks.map((link, i) => (
                <div key={i} className="flex items-center gap-2 p-2 bg-white/5 rounded">
                  <Link2 size={14} className="text-primary shrink-0" />
                  <span className="text-sm truncate flex-1">{link}</span>
                  <Button size="sm" variant="ghost" onClick={() => removeLink(i)} className="shrink-0">
                    <X size={14} />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div 
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors cursor-pointer mb-4 ${
              isDragging ? 'border-primary bg-primary/10' : 'border-white/20 hover:border-white/40'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('inspiration-file-input')?.click()}
            data-testid="dropzone-inspiration"
          >
            <input
              id="inspiration-file-input"
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />
            <Upload size={24} className="mx-auto mb-2 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {isUploading ? 'Uploading...' : 'Drag & drop images here, or click to browse'}
            </p>
            <p className="text-xs text-muted-foreground mt-1">PNG, JPG, GIF up to 10MB</p>
          </div>

          {inspirationImages.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mb-4">
              {inspirationImages.map((img, i) => (
                <div key={i} className="relative group aspect-square">
                  <img src={img} alt={`Inspiration ${i + 1}`} className="w-full h-full object-cover rounded-lg" />
                  <Button 
                    size="sm" 
                    variant="destructive" 
                    className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removeImage(i)}
                    data-testid={`button-remove-image-${i}`}
                  >
                    <X size={12} />
                  </Button>
                </div>
              ))}
            </div>
          )}

          <div>
            <Label>Notes about your vision</Label>
            <textarea 
              name="inspirationNotes"
              value={formData.inspirationNotes}
              onChange={handleChange}
              className="flex min-h-[60px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              placeholder="e.g., I love warm tones, cinematic slow-mo, natural lighting..."
              data-testid="input-inspiration-notes"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between w-full pt-4">
        <Button variant="outline" onClick={onBack}>{t.booking.back}</Button>
        <Button onClick={() => onNext({ ...formData, inspirationLinks, inspirationImages })} disabled={!isValid} size="lg">{t.booking.review}</Button>
      </div>
    </motion.div>
  );
}

function StepSummary({ formData, onBack, onConfirm, isLoading }: any) {
  const { t } = useLanguage();
  
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8 max-w-xl mx-auto text-center"
    >
      <div className="mb-6">
        <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
          <Check size={40} />
        </div>
        <h2 className="text-3xl font-serif font-bold mb-2">{t.booking.confirmTitle}</h2>
        <p className="text-muted-foreground">{t.booking.confirmSubtitle}</p>
      </div>

      <div className="bg-white/5 p-6 rounded-lg text-left space-y-4 border border-white/10">
        <div className="flex justify-between border-b border-white/10 pb-2">
          <span className="text-muted-foreground">{t.booking.service}:</span>
          <span className="font-bold capitalize">{formData.serviceType}</span>
        </div>
        <div className="flex justify-between border-b border-white/10 pb-2">
          <span className="text-muted-foreground">{t.booking.date}:</span>
          <span className="font-bold">{formData.date ? format(formData.date, "PPP") : "Not selected"}</span>
        </div>
        <div className="flex justify-between border-b border-white/10 pb-2">
          <span className="text-muted-foreground">{t.booking.package}:</span>
          <span className="font-bold capitalize text-primary">{formData.package}</span>
        </div>
        {(formData.serviceType === "collaboration" || formData.serviceType === "partnership") && (
          <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-center" data-testid="status-no-deposit">
            <span className="text-green-400 font-medium">
              {formData.serviceType === "partnership" 
                ? "No deposit required - We'll discuss terms for your ongoing partnership" 
                : "No deposit required for collaboration sessions"}
            </span>
          </div>
        )}
        <div className="pt-2">
          <span className="text-muted-foreground block mb-1">{t.booking.contact}:</span>
          <div className="font-medium">{formData.name}</div>
          <div className="text-sm text-muted-foreground">{formData.email}</div>
        </div>
      </div>

      <div className="flex justify-between w-full pt-4">
        <Button variant="outline" onClick={onBack} disabled={isLoading}>{t.booking.back}</Button>
        <Button 
          className="bg-primary text-black hover:bg-primary/90" 
          size="lg" 
          onClick={onConfirm}
          disabled={isLoading}
          data-testid="button-confirm-booking"
        >
          {isLoading ? t.booking.confirming : t.booking.confirmButton}
        </Button>
      </div>
    </motion.div>
  );
}

function StepSuccess({ formData, bookingId }: any) {
  const { t } = useLanguage();
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-12"
    >
      <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-8 text-green-500">
        <Check size={48} />
      </div>
      
      <h2 className="text-4xl font-serif font-bold mb-4">{t.booking.successTitle}</h2>
      <p className="text-xl text-muted-foreground mb-8 max-w-lg mx-auto">
        {t.booking.successMessage.replace("{name}", formData.name.split(' ')[0]).replace("{date}", formData.date ? format(formData.date, "PPP") : "")}
      </p>
      
      <div className="bg-white/5 p-6 rounded-lg border border-white/10 max-w-md mx-auto mb-10">
        <p className="text-sm text-muted-foreground mb-4">
          {t.booking.emailConfirmation.replace("{email}", formData.email)}
        </p>
        <div className="text-xs text-muted-foreground pt-4 border-t border-white/10">
          {t.booking.reference}: #{bookingId ? bookingId.slice(0, 8).toUpperCase() : "PENDING"}
        </div>
      </div>

      <Button 
        className="bg-primary text-black hover:bg-primary/90" 
        size="lg"
        onClick={() => window.location.href = "/"}
      >
        {t.booking.returnHome}
      </Button>
    </motion.div>
  );
}
