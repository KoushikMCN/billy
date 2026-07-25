"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, ArrowRight, ArrowLeft, X, FileText } from "lucide-react";

interface UploadBillModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface CreateRoomResponse {
  room_id: string;
}

export default function UploadBillModal({
  isOpen,
  onClose,
}: UploadBillModalProps) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [roomName, setRoomName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = e.target.files?.[0];

    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleClose = () => {
    setStep(1);
    setRoomName("");
    setFile(null);
    setError(null);
    setIsSubmitting(false);
    onClose();
  };

  const handleSubmit = async () => {
    if (!file || !roomName.trim()) return;

    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("name", roomName.trim());
    formData.append("bill", file);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/rooms/`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to create room");
      }

      const data: CreateRoomResponse = await response.json();
      router.push(`/rooms/${data.room_id}`);
    } catch {
      setError("Something went wrong. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="relative w-full max-w-xl rounded-3xl bg-white shadow-2xl p-8 mx-4">

        {/* Close */}
        <button
          onClick={handleClose}
          className="absolute right-5 top-5 text-slate-500 hover:text-red-900 transition"
        >
          <X size={22} />
        </button>

        {/* Progress */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div
            className={`h-3 w-3 rounded-full ${
              step >= 1 ? "bg-red-900" : "bg-slate-300"
            }`}
          />
          <div className="h-[2px] w-12 bg-slate-300" />
          <div
            className={`h-3 w-3 rounded-full ${
              step >= 2 ? "bg-red-900" : "bg-slate-300"
            }`}
          />
        </div>

        {/* STEP 1 */}
        <div
          className={`transition-all duration-300 ${
            step === 1
              ? "opacity-100 translate-y-0"
              : "opacity-0 -translate-y-4 hidden"
          }`}
        >
          <h2 className="font-playfair text-3xl font-semibold text-red-900 mb-3">
            Create a Room
          </h2>

          <p className="text-slate-600 leading-relaxed mb-8">
            A room is a shared space where everyone can review the
            receipt, choose the items they ordered, and instantly see
            how much they owe.
          </p>

          <label className="block text-blue-950 font-medium mb-2">
            Room Name
          </label>

          <input
            type="text"
            placeholder="Friday Dinner @ Empire"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-300"
          />

          <div className="flex justify-end mt-8">
            <button
              disabled={!roomName.trim()}
              onClick={() => setStep(2)}
              className="flex items-center gap-2 bg-slate-950 text-white px-6 py-3 rounded-xl hover:bg-red-900 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* STEP 2 */}
        <div
          className={`transition-all duration-300 ${
            step === 2
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4 hidden"
          }`}
        >
          <h2 className="font-playfair text-3xl font-semibold text-red-900 mb-3">
            Upload Receipt
          </h2>

          <p className="text-slate-600 mb-6">
            Upload a clear image or PDF of your bill.
          </p>

          <div className="text-sm text-slate-500 mb-5">
            Supported formats:
            <span className="font-medium ml-2">
              PNG, JPG, JPEG, PDF
            </span>
          </div>

          <label className="cursor-pointer block">
            <div className="border-2 border-dashed border-blue-200 rounded-2xl p-10 text-center hover:border-red-400 transition">
              <Upload
                size={40}
                className="mx-auto mb-4 text-blue-900"
              />

              <h3 className="font-medium text-blue-950 mb-2">
                Drag & drop your receipt
              </h3>

              <p className="text-sm text-slate-500">
                or click to browse files
              </p>

              <input
                type="file"
                accept=".png,.jpg,.jpeg,.pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </label>

          {file && (
            <div className="mt-5 rounded-xl bg-green-50 border border-green-200 p-4 flex items-center gap-3">
              <FileText
                size={20}
                className="text-green-700"
              />

              <div>
                <p className="text-green-800 font-medium">
                  {file.name}
                </p>

                <p className="text-xs text-green-600">
                  Ready for processing
                </p>
              </div>
            </div>
          )}

          <div className="mt-6 text-xs text-slate-500 leading-relaxed">
            Your receipt is processed securely and used only for
            calculating bill splits.
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-700">{error}</p>
          )}

          <div className="flex justify-between mt-8">
            <button
              onClick={() => setStep(1)}
              disabled={isSubmitting}
              className="flex items-center gap-2 border border-slate-300 px-5 py-3 rounded-xl hover:bg-slate-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft size={18} />
              Back
            </button>

            <button
              disabled={!file || isSubmitting}
              onClick={handleSubmit}
              className="bg-red-900 text-white px-6 py-3 rounded-xl hover:bg-red-950 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Uploading..." : "Split Bill"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
