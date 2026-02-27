import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Check, Clock, FileVideo, FileImage, AlertCircle, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

interface SelectionData {
  selection: {
    id: string;
    status: string;
    submittedAt: string | null;
    notes: string | null;
  };
  booking: {
    id: string;
    clientName: string;
    serviceType: string;
    projectDate: string;
  };
  files: {
    id: string;
    fileName: string;
    fileType: string;
    thumbnailUrl: string;
    fileSize: string | null;
    duration: string | null;
    description: string | null;
    isSelected: number;
    selectionStatus: string;
  }[];
}

function getFileIcon(fileType: string) {
  switch (fileType) {
    case "video":
      return <FileVideo className="w-6 h-6 text-blue-400" />;
    case "photo":
      return <FileImage className="w-6 h-6 text-green-400" />;
    default:
      return <FileVideo className="w-6 h-6 text-gray-400" />;
  }
}

export default function SelectionPage() {
  const params = useParams<{ token: string }>();
  const { toast } = useToast();
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [notes, setNotes] = useState("");

  const { data, isLoading, error, refetch } = useQuery<SelectionData>({
    queryKey: [`/api/select/${params.token}`],
    enabled: !!params.token,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/select/${params.token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedFileIds: Array.from(selectedFiles),
          notes: notes || null,
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to submit selection");
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Your selection has been submitted!" });
      refetch();
    },
    onError: (err: Error) => {
      toast({ title: err.message, variant: "destructive" });
    },
  });

  const toggleFile = (fileId: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(fileId)) {
      newSelected.delete(fileId);
    } else {
      newSelected.add(fileId);
    }
    setSelectedFiles(newSelected);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <Card className="max-w-md bg-gray-900 border-white/10">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Link Not Found</h2>
            <p className="text-gray-400">This selection link is invalid or has expired.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { selection, booking, files } = data;
  const isSubmitted = selection.status !== "pending";

  return (
    <div className="min-h-screen bg-black">
      <div className="bg-gradient-to-b from-gray-900 to-black py-8 px-6 border-b border-white/10">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-[#d4af37] rounded-full flex items-center justify-center">
              <span className="text-black font-bold text-sm">BZ</span>
            </div>
            <span className="text-[#d4af37] font-semibold">Business Zone Global Media</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mt-4">
            File Selection
          </h1>
          <p className="text-gray-400 mt-2">
            Hello {booking.clientName}! Please review and select the files you would like us to edit.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <Card className="bg-gray-900 border-white/10 mb-6">
          <CardHeader>
            <CardTitle className="text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#d4af37]" />
              Project Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Service</span>
                <p className="text-white font-medium capitalize">{booking.serviceType}</p>
              </div>
              <div>
                <span className="text-gray-400">Project Date</span>
                <p className="text-white font-medium">
                  {new Date(booking.projectDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <span className="text-gray-400">Status</span>
                <Badge
                  variant="outline"
                  className={
                    selection.status === "pending"
                      ? "text-yellow-400 border-yellow-400/30"
                      : selection.status === "submitted"
                      ? "text-blue-400 border-blue-400/30"
                      : "text-green-400 border-green-400/30"
                  }
                >
                  {selection.status === "pending"
                    ? "Awaiting Your Selection"
                    : selection.status === "submitted"
                    ? "Selection Submitted"
                    : "Approved - In Editing"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {isSubmitted ? (
          <Card className="bg-gray-900 border-white/10">
            <CardContent className="pt-6 text-center py-12">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-green-400" />
              </div>
              <h2 className="text-xl font-semibold text-white mb-2">Selection Submitted</h2>
              <p className="text-gray-400 max-w-md mx-auto">
                Thank you! Your file selection has been submitted. Our team will begin working on your selected files soon.
              </p>
              {selection.notes && (
                <div className="mt-6 p-4 bg-white/5 rounded-lg max-w-md mx-auto">
                  <p className="text-sm text-gray-400">Your notes:</p>
                  <p className="text-white mt-1">{selection.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="bg-gray-900 border-white/10 mb-6">
              <CardHeader>
                <CardTitle className="text-white">Select Files for Editing</CardTitle>
                <CardDescription>
                  Click on the files you want us to edit. Selected files will be highlighted.
                  <br />
                  <span className="text-yellow-400">Note: These are preview versions only. Final files will be delivered after editing.</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                {files.length === 0 ? (
                  <p className="text-center text-gray-400 py-8">
                    No files available for selection yet. Please check back later.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {files.map((file) => {
                      const isSelected = selectedFiles.has(file.id);
                      return (
                        <div
                          key={file.id}
                          onClick={() => toggleFile(file.id)}
                          className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                            isSelected
                              ? "border-[#d4af37] ring-2 ring-[#d4af37]/30"
                              : "border-white/10 hover:border-white/30"
                          }`}
                          data-testid={`file-select-${file.id}`}
                        >
                          <div className="aspect-video bg-gray-800 relative">
                            <img
                              src={file.thumbnailUrl}
                              alt={file.fileName}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                              }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                              {getFileIcon(file.fileType)}
                            </div>
                            {isSelected && (
                              <div className="absolute top-2 right-2 w-6 h-6 bg-[#d4af37] rounded-full flex items-center justify-center">
                                <Check className="w-4 h-4 text-black" />
                              </div>
                            )}
                          </div>
                          <div className="p-3 bg-gray-800">
                            <p className="text-sm text-white font-medium truncate">{file.fileName}</p>
                            <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                              <span className="capitalize">{file.fileType}</span>
                              {file.duration && <span>• {file.duration}</span>}
                              {file.fileSize && <span>• {file.fileSize}</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {files.length > 0 && (
              <Card className="bg-gray-900 border-white/10">
                <CardHeader>
                  <CardTitle className="text-white">Additional Notes (Optional)</CardTitle>
                  <CardDescription>
                    Any special requests or instructions for the editing team?
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Please make the colors warmer, add slow-motion to the ceremony shots..."
                    className="bg-white/5 border-white/10 min-h-[100px]"
                    data-testid="input-selection-notes"
                  />
                  <div className="flex items-center justify-between mt-6">
                    <p className="text-sm text-gray-400">
                      {selectedFiles.size} file{selectedFiles.size !== 1 ? "s" : ""} selected
                    </p>
                    <Button
                      onClick={() => submitMutation.mutate()}
                      disabled={selectedFiles.size === 0 || submitMutation.isPending}
                      className="bg-[#d4af37] text-black hover:bg-[#c9a432]"
                      data-testid="button-submit-selection"
                    >
                      <Send className="w-4 h-4 mr-2" />
                      {submitMutation.isPending ? "Submitting..." : "Submit Selection"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </div>

      <footer className="border-t border-white/10 py-6 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Business Zone Global Media. All rights reserved.</p>
          <p className="mt-1">Files shown are preview versions and cannot be downloaded.</p>
        </div>
      </footer>
    </div>
  );
}
