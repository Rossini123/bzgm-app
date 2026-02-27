import { useState, useRef, DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Upload, 
  FileVideo, 
  FileImage, 
  FileText, 
  Trash2, 
  GripVertical,
  Plus,
  X 
} from "lucide-react";

interface FileItem {
  id: string;
  fileName: string;
  fileType: string;
  fileUrl?: string;
  thumbnailUrl?: string;
  originalUrl?: string;
  fileSize?: string;
  description?: string;
  duration?: string;
  selectionStatus?: string;
}

interface DragDropFileManagerProps {
  files: FileItem[];
  onReorder?: (files: FileItem[]) => void;
  onDelete: (id: string) => void;
  onAdd: (file: Omit<FileItem, "id">) => void;
  fileType: "raw" | "deliverable";
  isLoading?: boolean;
}

const getFileIcon = (type: string) => {
  switch (type) {
    case "video":
      return <FileVideo className="h-5 w-5 text-purple-400" />;
    case "photo":
      return <FileImage className="h-5 w-5 text-blue-400" />;
    default:
      return <FileText className="h-5 w-5 text-gray-400" />;
  }
};

export default function DragDropFileManager({
  files,
  onReorder,
  onDelete,
  onAdd,
  fileType,
  isLoading,
}: DragDropFileManagerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newFile, setNewFile] = useState({
    fileName: "",
    fileType: "video",
    fileUrl: "",
    thumbnailUrl: "",
    originalUrl: "",
    fileSize: "",
    description: "",
    duration: "",
  });

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleDragOverItem = (e: DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex || !onReorder) return;

    const newFiles = [...files];
    const draggedItem = newFiles[draggedIndex];
    newFiles.splice(draggedIndex, 1);
    newFiles.splice(targetIndex, 0, draggedItem);
    setDraggedIndex(targetIndex);
    onReorder(newFiles);
  };

  const handleAddFile = () => {
    if (!newFile.fileName) return;
    
    if (fileType === "raw") {
      onAdd({
        fileName: newFile.fileName,
        fileType: newFile.fileType,
        thumbnailUrl: newFile.thumbnailUrl,
        originalUrl: newFile.originalUrl,
        fileSize: newFile.fileSize,
        description: newFile.description,
        duration: newFile.duration,
      });
    } else {
      onAdd({
        fileName: newFile.fileName,
        fileType: newFile.fileType,
        fileUrl: newFile.fileUrl,
        fileSize: newFile.fileSize,
        description: newFile.description,
      });
    }
    
    setNewFile({
      fileName: "",
      fileType: "video",
      fileUrl: "",
      thumbnailUrl: "",
      originalUrl: "",
      fileSize: "",
      description: "",
      duration: "",
    });
    setIsAddingNew(false);
  };

  return (
    <div className="space-y-4">
      <div
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          isDragging
            ? "border-primary bg-primary/10"
            : "border-white/20 hover:border-white/40"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="drop-zone"
      >
        <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-4" />
        <p className="text-muted-foreground mb-2">
          Drag files here or click to add
        </p>
        <Button 
          variant="outline" 
          onClick={() => setIsAddingNew(true)}
          data-testid="button-add-file"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add {fileType === "raw" ? "Raw File" : "Deliverable"}
        </Button>
      </div>

      {isAddingNew && (
        <Card className="bg-white/5 border-primary/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="font-medium">Add New {fileType === "raw" ? "Raw File" : "Deliverable"}</h4>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsAddingNew(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>File Name</Label>
                <Input
                  value={newFile.fileName}
                  onChange={(e) => setNewFile({ ...newFile, fileName: e.target.value })}
                  placeholder="e.g., highlight_reel.mp4"
                  data-testid="input-file-name"
                />
              </div>
              <div>
                <Label>Type</Label>
                <Select
                  value={newFile.fileType}
                  onValueChange={(v) => setNewFile({ ...newFile, fileType: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="photo">Photo</SelectItem>
                    <SelectItem value="document">Document</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {fileType === "raw" ? (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Thumbnail URL (low-res preview)</Label>
                  <Input
                    value={newFile.thumbnailUrl}
                    onChange={(e) => setNewFile({ ...newFile, thumbnailUrl: e.target.value })}
                    placeholder="https://..."
                    data-testid="input-thumbnail-url"
                  />
                </div>
                <div>
                  <Label>Original URL (full quality)</Label>
                  <Input
                    value={newFile.originalUrl}
                    onChange={(e) => setNewFile({ ...newFile, originalUrl: e.target.value })}
                    placeholder="https://..."
                    data-testid="input-original-url"
                  />
                </div>
              </div>
            ) : (
              <div>
                <Label>File URL</Label>
                <Input
                  value={newFile.fileUrl}
                  onChange={(e) => setNewFile({ ...newFile, fileUrl: e.target.value })}
                  placeholder="https://..."
                  data-testid="input-file-url"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>File Size</Label>
                <Input
                  value={newFile.fileSize}
                  onChange={(e) => setNewFile({ ...newFile, fileSize: e.target.value })}
                  placeholder="e.g., 250MB"
                />
              </div>
              {fileType === "raw" && (
                <div>
                  <Label>Duration</Label>
                  <Input
                    value={newFile.duration}
                    onChange={(e) => setNewFile({ ...newFile, duration: e.target.value })}
                    placeholder="e.g., 2:30"
                  />
                </div>
              )}
            </div>

            <div>
              <Label>Description</Label>
              <Input
                value={newFile.description}
                onChange={(e) => setNewFile({ ...newFile, description: e.target.value })}
                placeholder="Brief description..."
              />
            </div>

            <Button 
              onClick={handleAddFile} 
              disabled={!newFile.fileName || isLoading}
              className="w-full"
              data-testid="button-confirm-add"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add File
            </Button>
          </CardContent>
        </Card>
      )}

      {files.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          No files yet. Add your first file above.
        </div>
      ) : (
        <div className="space-y-2">
          {files.map((file, index) => (
            <div
              key={file.id}
              draggable={!!onReorder}
              onDragStart={() => handleDragStart(index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => handleDragOverItem(e, index)}
              className={`flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-all ${
                draggedIndex === index ? "opacity-50 scale-[0.98]" : ""
              } ${onReorder ? "cursor-grab active:cursor-grabbing" : ""}`}
              data-testid={`file-item-${file.id}`}
            >
              {onReorder && (
                <GripVertical className="h-5 w-5 text-muted-foreground flex-shrink-0" />
              )}
              
              {getFileIcon(file.fileType)}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate">{file.fileName}</span>
                  <Badge variant="outline" className="text-xs">
                    {file.fileType}
                  </Badge>
                  {file.selectionStatus && (
                    <Badge 
                      className={
                        file.selectionStatus === "selected" 
                          ? "bg-green-500/20 text-green-400" 
                          : "bg-gray-500/20 text-gray-400"
                      }
                    >
                      {file.selectionStatus}
                    </Badge>
                  )}
                </div>
                <div className="text-sm text-muted-foreground truncate">
                  {file.fileSize && <span>{file.fileSize}</span>}
                  {file.duration && <span className="ml-2">{file.duration}</span>}
                  {file.description && <span className="ml-2">{file.description}</span>}
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(file.id)}
                className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                data-testid={`button-delete-${file.id}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
