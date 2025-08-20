"use client";

import { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { Upload, ChevronUp } from "lucide-react";
import { apiService } from "@/services/api";

interface UploadFormData {
  file: File | null;
}

export default function UploadPage() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UploadFormData>({
    defaultValues: {
      file: null,
    },
  });

  const selectedFile = watch("file");

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === "text/csv" || file.name.toLowerCase().endsWith(".csv")) {
        setValue("file", file);
        setUploadStatus({ type: null, message: "" });
      } else {
        setUploadStatus({
          type: "error",
          message: "Please upload a CSV file only",
        });
      }
    }
  }, [setValue]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "text/csv" || file.name.toLowerCase().endsWith(".csv")) {
        setValue("file", file);
        setUploadStatus({ type: null, message: "" });
      } else {
        setUploadStatus({
          type: "error",
          message: "Please upload a CSV file only",
        });
      }
    }
  };

  const onSubmit = async (data: UploadFormData) => {
    if (!data.file) {
      setUploadStatus({
        type: "error",
        message: "Please select a file to upload",
      });
      return;
    }

    setUploading(true);
    setUploadStatus({ type: null, message: "" });

    try {
      const formData = new FormData();
      formData.append("file", data.file);

      await apiService.uploadFile(formData);

      setUploadStatus({
        type: "success",
        message: "File uploaded successfully!",
      });
      
      setValue("file", null);
      
      const fileInput = document.getElementById("file-input") as HTMLInputElement;
      if (fileInput) fileInput.value = "";
      
    } catch (error: any) {
      console.error("Upload error:", error);
      console.error("Error response:", error.response);
      setUploadStatus({
        type: "error",
        message: error.response?.data?.message || "Upload failed. Please try again.",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Upload File</h2>
          <ChevronUp className="w-5 h-5 text-blue-500" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* File Upload Area */}
          <div>
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                isDragOver
                  ? "border-blue-500 bg-blue-50"
                  : "border-gray-300 hover:border-gray-400"
              }`}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
            >
              <Upload className="mx-auto h-12 w-12 text-blue-500 mb-4" />
              <p className="text-gray-600 mb-2">
                Drag and drop a CSV file here or{" "}
                <label
                  htmlFor="file-input"
                  className="text-blue-500 hover:text-blue-700 cursor-pointer font-medium"
                >
                  browse files
                </label>
              </p>
              <input
                id="file-input"
                type="file"
                accept=".csv"
                onChange={handleFileSelect}
                className="hidden"
              />
              {selectedFile && (
                <p className="text-sm text-gray-500 mt-2">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>
          </div>

          {/* Status Message */}
          {uploadStatus.type && (
            <div
              className={`p-4 rounded-md ${
                uploadStatus.type === "success"
                  ? "bg-green-50 text-green-800 border border-green-200"
                  : "bg-red-50 text-red-800 border border-red-200"
              }`}
            >
              {uploadStatus.message}
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {uploading ? "Uploading..." : "Upload File"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
