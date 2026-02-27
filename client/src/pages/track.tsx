import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Check, Clock, Lock, Download, AlertCircle, FileVideo, FileImage, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface TrackingData {
  booking: {
    id: string;
    clientName: string;
    serviceType: string;
    projectDate: string;
    status: string;
    amount: string | null;
  };
  stages: {
    stageKey: string;
    stageName: string;
    status: string;
    startedAt: string | null;
    completedAt: string | null;
  }[];
  deliverables: {
    id: string;
    fileName: string;
    fileType: string;
    fileSize: string | null;
    description: string | null;
    isLocked: number;
    fileUrl: string | null;
  }[];
  paymentRequired: boolean;
  paymentCompleted: boolean;
}

function getFileIcon(fileType: string) {
  switch (fileType) {
    case "video":
      return <FileVideo className="w-5 h-5 text-blue-400" />;
    case "photo":
      return <FileImage className="w-5 h-5 text-green-400" />;
    default:
      return <FileText className="w-5 h-5 text-gray-400" />;
  }
}

function StageProgress({ stages }: { stages: TrackingData["stages"] }) {
  return (
    <div className="space-y-4">
      {stages.map((stage, index) => {
        const isCompleted = stage.status === "completed";
        const isInProgress = stage.status === "in_progress";
        const isPending = stage.status === "pending";
        
        return (
          <div key={stage.stageKey} className="flex items-start gap-4">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isCompleted ? "bg-green-500" : isInProgress ? "bg-[#d4af37]" : "bg-gray-700"
              }`}>
                {isCompleted ? (
                  <Check className="w-5 h-5 text-white" />
                ) : isInProgress ? (
                  <Clock className="w-5 h-5 text-black" />
                ) : (
                  <span className="text-gray-400 text-sm">{index + 1}</span>
                )}
              </div>
              {index < stages.length - 1 && (
                <div className={`w-0.5 h-12 ${isCompleted ? "bg-green-500" : "bg-gray-700"}`} />
              )}
            </div>
            <div className="flex-1 pb-8">
              <h4 className={`font-medium ${isCompleted ? "text-green-400" : isInProgress ? "text-[#d4af37]" : "text-gray-400"}`}>
                {stage.stageName}
              </h4>
              <p className="text-sm text-gray-500 capitalize">{stage.status.replace("_", " ")}</p>
              {stage.completedAt && (
                <p className="text-xs text-gray-600 mt-1">
                  Completed: {new Date(stage.completedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function TrackPage() {
  const { token } = useParams<{ token: string }>();

  const { data, isLoading, error } = useQuery<TrackingData>({
    queryKey: ["/api/client/track", token],
    queryFn: async () => {
      const res = await fetch(`/api/client/track/${token}`);
      if (!res.ok) throw new Error("Invalid tracking link");
      return res.json();
    },
    enabled: !!token,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center" data-testid="loading-container">
        <div className="animate-pulse text-[#d4af37]">Loading your project...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4" data-testid="error-container">
        <Card className="max-w-md w-full bg-[#1a1a1a] border-red-500/30">
          <CardContent className="pt-6 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Invalid Link</h2>
            <p className="text-gray-400">This tracking link is invalid or has expired.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const completedStages = data.stages.filter(s => s.status === "completed").length;
  const progressPercent = Math.round((completedStages / data.stages.length) * 100) || 0;

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-12 px-4" data-testid="track-page">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-serif font-bold text-white mb-2">Project Status</h1>
          <p className="text-gray-400">Track the progress of your project</p>
        </div>

        <Card className="bg-[#1a1a1a] border-[#d4af37]/30">
          <CardHeader>
            <CardTitle className="text-white flex items-center justify-between">
              <span>Hello, {data.booking.clientName}</span>
              <Badge className={`${
                data.booking.status === "completed" ? "bg-green-500/20 text-green-400" :
                data.booking.status === "in_progress" ? "bg-[#d4af37]/20 text-[#d4af37]" :
                "bg-gray-500/20 text-gray-400"
              }`}>
                {data.booking.status.replace("_", " ").toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription className="text-gray-400">
              <span className="capitalize">{data.booking.serviceType}</span> | {new Date(data.booking.projectDate).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-400">Overall Progress</span>
                <span className="text-[#d4af37] font-medium">{progressPercent}%</span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#d4af37] transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-[#1a1a1a] border-white/10">
          <CardHeader>
            <CardTitle className="text-white">Production Stages</CardTitle>
          </CardHeader>
          <CardContent>
            <StageProgress stages={data.stages} />
          </CardContent>
        </Card>

        {data.deliverables.length > 0 && (
          <Card className="bg-[#1a1a1a] border-white/10">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                Your Deliverables
                {data.paymentRequired && (
                  <Badge className="bg-yellow-500/20 text-yellow-400">
                    <Lock className="w-3 h-3 mr-1" /> Payment Required
                  </Badge>
                )}
                {data.paymentCompleted && (
                  <Badge className="bg-green-500/20 text-green-400">
                    Unlocked
                  </Badge>
                )}
              </CardTitle>
              <CardDescription className="text-gray-400">
                {data.paymentRequired 
                  ? "Complete payment to access your files" 
                  : "Download your completed project files"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {data.deliverables.map((file) => (
                <div 
                  key={file.id}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    file.isLocked ? "bg-gray-800/50" : "bg-[#d4af37]/10"
                  }`}
                  data-testid={`deliverable-${file.id}`}
                >
                  <div className="flex items-center gap-3">
                    {getFileIcon(file.fileType)}
                    <div>
                      <p className={`font-medium ${file.isLocked ? "text-gray-400" : "text-white"}`}>
                        {file.fileName}
                      </p>
                      {file.fileSize && (
                        <p className="text-xs text-gray-500">{file.fileSize}</p>
                      )}
                      {file.description && (
                        <p className="text-xs text-gray-500 mt-1">{file.description}</p>
                      )}
                    </div>
                  </div>
                  {file.isLocked ? (
                    <Lock className="w-5 h-5 text-gray-500" />
                  ) : (
                    <Button
                      size="sm"
                      className="bg-[#d4af37] text-black hover:bg-[#c4a030]"
                      onClick={() => window.open(file.fileUrl!, "_blank")}
                      data-testid={`button-download-${file.id}`}
                    >
                      <Download className="w-4 h-4 mr-1" /> Download
                    </Button>
                  )}
                </div>
              ))}

              {data.paymentRequired && data.booking.amount && (
                <div className="mt-6 p-4 bg-[#d4af37]/10 rounded-lg border border-[#d4af37]/30">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-gray-400">Amount Due</span>
                    <span className="text-2xl font-bold text-[#d4af37]">
                      ZMW {data.booking.amount}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 text-center">
                    Contact us to complete payment and unlock your files
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="text-center text-sm text-gray-500">
          <p>Questions about your project?</p>
          <p className="text-[#d4af37]">Contact us at info@bzgm.com</p>
        </div>
      </div>
    </div>
  );
}
