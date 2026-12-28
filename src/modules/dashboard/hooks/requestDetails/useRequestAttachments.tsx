/* eslint-disable @typescript-eslint/no-floating-promises */
import { getFileIconStyle } from "../../../../shared/utils/fileTypeIcon";
import { IRequestAttachmentsProps } from "../../entities/types";
import { useEffect, useState } from "react";
import {
  deleteRequestAttachment,
  getRequestAttachments,
  uploadPaymentRequestAttachment,
} from "../../services/DashboardServices";
import { useToastNotifier } from "../../../../context/ToastContext";

// Data and state layer for RequestAttachments.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestAttachments = ({ requestId }: IRequestAttachmentsProps) => {
  const toast = useToastNotifier();
  const [files, setFiles] = useState<any[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // 🔹 Load existing files
  /*const loadFiles = async () => {
    //setLoading(true);
    const { data } = await getRequestAttachments(requestId);
    if (data) setFiles(data);
    console.log("data", data);
    setLoading(false);
  };*/
  const loadFiles = async () => {
    setLoading(true);

    const response = await getRequestAttachments(requestId);

    console.log("Attachment response:", response);
    console.log("Attachment data:", response.data);

    if (response.data) {
      setFiles(response.data);
    }

    setLoading(false);
  };

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-floating-promises
    if (requestId) loadFiles();
  }, [requestId]);

  const handleUpload = async () => {
    if (!newFiles.length) return;

    // ✅ duplicate file check
    const existingFileNames = files.map((f) => f.FileLeafRef);

    const duplicate = newFiles.find((file) =>
      existingFileNames.includes(file.name),
    );

    if (duplicate) {
      toast.warn(`${duplicate.name} already exists`);
      return;
    }

    try {
      setUploading(true);

      for (const file of newFiles) {
        await uploadPaymentRequestAttachment(requestId, file);
        console.log("Uploaded:", file.name);
      }

      toast.success("Files uploaded successfully");

      setNewFiles([]);

      await loadFiles();
      console.log("Files state:", files);
    } catch (error) {
      console.error(error);

      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };



  const removeSelectedFile = (index: number) => {
    setNewFiles((currentFiles) =>
      currentFiles.filter((_, fileIndex) => fileIndex !== index),
    );
  };

  return {
    files,
    newFiles,
    setNewFiles,
    loading,
    uploading,
    loadFiles,
    handleUpload,
    getFileIconStyle,
    removeSelectedFile,
    deleteRequestAttachment,
  };
};

export default useRequestAttachments;
