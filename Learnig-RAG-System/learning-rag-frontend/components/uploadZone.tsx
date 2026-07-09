"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";

type Props = {
  onFileSelected: (file: File) => void;
};

export default function UploadZone({
  onFileSelected,
}: Props) {

  const onDrop = useCallback((acceptedFiles: File[]) => {

    if (acceptedFiles.length > 0) {

      onFileSelected(acceptedFiles[0]);

    }

  }, [onFileSelected]);

  const { getRootProps, getInputProps, isDragActive } =
    useDropzone({
      onDrop,
      multiple: false,
    });

  return (

    <div
      {...getRootProps()}
      className="border-2 border-dashed rounded-lg p-10 text-center cursor-pointer"
    >

      <input {...getInputProps()} />

      {isDragActive
        ? "Drop your file here..."
        : "Drag & Drop or Click"}

    </div>

  );
}