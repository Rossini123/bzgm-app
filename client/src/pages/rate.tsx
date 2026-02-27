import { useState } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Star, Check, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

interface RatingData {
  id: string;
  bookingId: string;
  teamMemberId: string;
  clientEmail: string;
  rating: number;
  comment: string | null;
  isSubmitted: number;
  booking: {
    clientName: string;
    serviceType: string;
    projectDate: string;
  } | null;
  teamMember: {
    name: string;
    role: string;
  } | null;
}

export default function RatePage() {
  const { token } = useParams<{ token: string }>();
  const [selectedRating, setSelectedRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");

  const { data: ratingData, isLoading, error } = useQuery<RatingData>({
    queryKey: ["/api/ratings/token", token],
    queryFn: async () => {
      const res = await fetch(`/api/ratings/token/${token}`);
      if (!res.ok) throw new Error("Rating not found");
      return res.json();
    },
    enabled: !!token,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/ratings/submit/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: selectedRating, comment }),
      });
      if (!res.ok) throw new Error("Failed to submit rating");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center" data-testid="loading-container">
        <div className="animate-pulse text-[#d4af37]">Loading...</div>
      </div>
    );
  }

  if (error || !ratingData) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4" data-testid="error-container">
        <Card className="max-w-md w-full bg-[#1a1a1a] border-red-500/30">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <p className="text-white">This rating link is invalid or has expired.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (ratingData.isSubmitted === 1 || submitMutation.isSuccess) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4" data-testid="success-container">
        <Card className="max-w-md w-full bg-[#1a1a1a] border-[#d4af37]/30">
          <CardContent className="pt-6 text-center">
            <div className="w-16 h-16 bg-[#d4af37] rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-black" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-2">Thank You!</h2>
            <p className="text-gray-400">Your feedback has been submitted successfully.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const displayRating = hoveredRating || selectedRating;

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4" data-testid="rating-page">
      <Card className="max-w-lg w-full bg-[#1a1a1a] border-[#d4af37]/30">
        <CardHeader className="text-center border-b border-gray-800">
          <CardTitle className="text-2xl text-white">Rate Your Experience</CardTitle>
          <CardDescription className="text-gray-400">
            Share your feedback for our service
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6 space-y-6">
          {ratingData.teamMember && (
            <div className="text-center">
              <p className="text-gray-400 text-sm">Your feedback for</p>
              <p className="text-xl font-semibold text-[#d4af37]" data-testid="text-team-member-name">
                {ratingData.teamMember.name}
              </p>
              <p className="text-gray-500 text-sm capitalize">{ratingData.teamMember.role.replace("_", " ")}</p>
            </div>
          )}

          {ratingData.booking && (
            <div className="bg-[#0a0a0a] rounded-lg p-4 text-center">
              <p className="text-gray-400 text-sm">Service provided</p>
              <p className="text-white font-medium capitalize" data-testid="text-service-type">
                {ratingData.booking.serviceType}
              </p>
              <p className="text-gray-500 text-sm">
                {new Date(ratingData.booking.projectDate).toLocaleDateString()}
              </p>
            </div>
          )}

          <div className="text-center">
            <p className="text-white mb-3">How would you rate the service?</p>
            <div className="flex justify-center gap-2" data-testid="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="p-1 transition-transform hover:scale-110"
                  data-testid={`button-star-${star}`}
                >
                  <Star
                    className={`w-10 h-10 transition-colors ${
                      star <= displayRating
                        ? "fill-[#d4af37] text-[#d4af37]"
                        : "text-gray-600"
                    }`}
                  />
                </button>
              ))}
            </div>
            {selectedRating > 0 && (
              <p className="text-[#d4af37] mt-2 text-sm">
                {selectedRating === 1 && "Poor"}
                {selectedRating === 2 && "Fair"}
                {selectedRating === 3 && "Good"}
                {selectedRating === 4 && "Very Good"}
                {selectedRating === 5 && "Excellent"}
              </p>
            )}
          </div>

          <div>
            <label className="text-white text-sm block mb-2">
              Additional Comments (Optional)
            </label>
            <Textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience..."
              className="bg-[#0a0a0a] border-gray-700 text-white placeholder:text-gray-500 min-h-[100px]"
              data-testid="input-comment"
            />
          </div>

          <Button
            onClick={() => submitMutation.mutate()}
            disabled={selectedRating === 0 || submitMutation.isPending}
            className="w-full bg-[#d4af37] text-black hover:bg-[#c4a030] disabled:opacity-50"
            data-testid="button-submit-rating"
          >
            {submitMutation.isPending ? "Submitting..." : "Submit Rating"}
          </Button>

          {submitMutation.isError && (
            <p className="text-red-500 text-center text-sm" data-testid="text-error">
              Failed to submit rating. Please try again.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
