import { useRef, useState } from "react";
import { IPaymentRequestData } from "../../../types/Types";
import { useToastNotifier } from "../../../context/ToastContext";
import { getRequestAttachments } from "../services/DashboardServices";
import { IRequestFile } from "../entities/types";

// Data and state layer for the files popup of a single request.
// eslint-disable-next-line @typescript-eslint/explicit-function-return-type
const useRequestFiles = () => {
  const toast = useToastNotifier();
  const [filesRequest, setFilesRequest] = useState<IPaymentRequestData | null>(
    null,
  );
  const [requestFiles, setRequestFiles] = useState<IRequestFile[]>([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [filesFailed, setFilesFailed] = useState(false);
  // Lets a slow response for a previously opened request be ignored.
  const latestLoad = useRef(0);

  // Opens the popup and loads the files of the selected request only.
  const openRequestFiles = async (
    request: IPaymentRequestData,
  ): Promise<void> => {
    const load = ++latestLoad.current;

    setFilesRequest(request);
    setRequestFiles([]);
    setFilesFailed(false);
    setFilesLoading(true);

    const response = await getRequestAttachments(String(request.RequestID));
    if (load !== latestLoad.current) return;

    if (response.data) {
      setRequestFiles(response.data as IRequestFile[]);
    } else {
      setFilesFailed(true);
      toast.error("Unable to load files");
    }
    setFilesLoading(false);
  };

  // Closes the popup and discards any load still in progress.
  const closeRequestFiles = (): void => {
    latestLoad.current++;
    setFilesRequest(null);
    setRequestFiles([]);
  };

  return {
    filesRequest,
    requestFiles,
    filesLoading,
    filesFailed,
    openRequestFiles,
    closeRequestFiles,
  };
};

export default useRequestFiles;
