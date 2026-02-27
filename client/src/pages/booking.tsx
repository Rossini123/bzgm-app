import BookingForm from "@/components/booking/BookingForm";

export default function Booking() {
  return (
    <div className="min-h-screen bg-background pt-32 pb-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">Book Your Session</h1>
          <p className="text-lg text-muted-foreground">
            Ready to tell your story? Fill out the form below to get started. 
            We'll customize a package that perfectly fits your vision.
          </p>
        </div>
        
        <BookingForm />
      </div>
    </div>
  );
}
