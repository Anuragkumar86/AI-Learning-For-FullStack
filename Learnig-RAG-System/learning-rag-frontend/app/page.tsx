"use client";

import { useState } from "react";

import UploadZone from "@/components/uploadZone";

import { uploadDocument } from "@/services/upload";

export default function Home() {

  const [documentId, setDocumentId] = useState<number | null>(null);

  async function handleUpload(file: File) {

    const result = await uploadDocument(file);

    setDocumentId(result.document.id);

  }

  return (

    <main className="max-w-4xl mx-auto py-10">

      <UploadZone onFileSelected={handleUpload} />

      {documentId && (

        <p>

          Document Indexed

          #{documentId}

        </p>

      )}

    </main>

  );

}