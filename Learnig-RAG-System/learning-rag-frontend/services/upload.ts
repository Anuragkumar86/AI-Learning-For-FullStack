const API_URL = "http://localhost:5000";

export async function uploadDocument(file: File) {
  const formData = new FormData();

  formData.append("file", file);

  formData.append("userId", "1");

  const response = await fetch(`${API_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Upload failed");
  }

  return response.json();
}