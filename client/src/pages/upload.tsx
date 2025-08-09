import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import FileDropzone from "@/components/upload/file-dropzone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Upload() {
  const { toast } = useToast();
  const { user, firebaseUser } = useAuth();
  const queryClient = useQueryClient();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [type, setType] = useState("");
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (user && user.role === 'student') {
      toast({
        title: "Access Denied",
        description: "Only teachers and administrators can upload resources.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.history.back();
      }, 1000);
    }
  }, [user, toast]);

  const uploadMutation = useMutation({
    mutationFn: async ({ title, description, subject, type, file }: { title: string, description: string, subject: string, type: string, file: File | null }) => {
      let fileUrl = null;
      let fileName = null;
      let fileSize = null;

      if (file) {
        // 1. Get signed URL from our backend
        const token = await firebaseUser?.getIdToken();
        const res = await fetch('/api/resources/upload-url', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ fileName: file.name, contentType: file.type }),
        });

        if (!res.ok) {
          throw new Error('Failed to get signed URL');
        }

        const { uploadUrl, fileUrl: publicFileUrl } = await res.json();
        fileUrl = publicFileUrl;
        fileName = file.name;
        fileSize = file.size;

        // 2. Upload file to signed URL
        const uploadRes = await fetch(uploadUrl, {
          method: 'PUT',
          body: file,
          headers: {
            'Content-Type': file.type,
          },
        });

        if (!uploadRes.ok) {
          throw new Error('Failed to upload file to storage');
        }
      }

      // 3. Create resource in our database
      const token = await firebaseUser?.getIdToken();
      const resourceData = { title, description, subject, type, fileUrl, fileName, fileSize };

      const createRes = await fetch('/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(resourceData),
      });

      if (!createRes.ok) {
        throw new Error('Failed to create resource in database');
      }

      return createRes.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Resource uploaded successfully!",
      });
      
      // Clear form
      setTitle("");
      setDescription("");
      setSubject("");
      setType("");
      setFile(null);
      
      // Invalidate and refetch resources
      queryClient.invalidateQueries({ queryKey: ['/api/resources'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to upload resource",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !subject || !type) {
      toast({
        title: "Validation Error",
        description: "Please fill out all required fields.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate({ title, description, subject, type, file });
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  if (user.role === 'student') {
    return <div>Access denied...</div>;
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 overflow-hidden">
          <div className="p-6 lg:p-8 max-w-4xl mx-auto">
            {/* Page Header */}
            <div className="mb-8">
              <h1 className="text-2xl lg:text-3xl font-bold text-neutral-800 mb-2" data-testid="text-page-title">
                Upload Resource
              </h1>
              <p className="text-neutral-600" data-testid="text-page-subtitle">
                Share educational content with students and colleagues.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Resource Details */}
                <Card>
                  <CardHeader>
                    <CardTitle data-testid="text-resource-details-title">Resource Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="title" data-testid="label-title">
                        Title *
                      </Label>
                      <Input
                        id="title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter resource title"
                        className="mt-1"
                        data-testid="input-title"
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="description" data-testid="label-description">
                        Description
                      </Label>
                      <Textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Describe the resource content and learning objectives"
                        className="mt-1"
                        rows={4}
                        data-testid="textarea-description"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="subject" data-testid="label-subject">
                          Subject *
                        </Label>
                        <Select value={subject} onValueChange={setSubject}>
                          <SelectTrigger className="mt-1" data-testid="select-subject">
                            <SelectValue placeholder="Select subject" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ai">Artificial Intelligence</SelectItem>
                            <SelectItem value="robotics">Robotics</SelectItem>
                            <SelectItem value="computer_science">Computer Science</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="type" data-testid="label-type">
                          Type *
                        </Label>
                        <Select value={type} onValueChange={setType}>
                          <SelectTrigger className="mt-1" data-testid="select-type">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pdf">PDF Document</SelectItem>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="article">Article</SelectItem>
                            <SelectItem value="document">Document</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* File Upload */}
                <Card>
                  <CardHeader>
                    <CardTitle data-testid="text-file-upload-title">File Upload</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FileDropzone 
                      file={file} 
                      onFileSelect={setFile}
                      testId="file-dropzone"
                    />
                    {file && (
                      <div className="mt-4 p-3 bg-neutral-100 rounded-lg">
                        <p className="text-sm font-medium text-neutral-800" data-testid="text-selected-file">
                          Selected: {file.name}
                        </p>
                        <p className="text-xs text-neutral-600 mt-1">
                          {Math.round(file.size / 1024)} KB
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Upload Button */}
              <div className="flex justify-end space-x-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.history.back()}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={uploadMutation.isPending || !title.trim() || !subject || !type}
                  className="bg-primary hover:bg-primary/90"
                  data-testid="button-upload"
                >
                  {uploadMutation.isPending ? "Uploading..." : "Upload Resource"}
                </Button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}
