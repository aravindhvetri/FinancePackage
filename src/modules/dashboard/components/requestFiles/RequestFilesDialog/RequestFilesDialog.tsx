import * as React from "react";
import styles from "./RequestFilesDialog.module.scss";
import CustomDialog from "../../../../../shared/components/CustomDialog/CustomDialog";
import GlobalLoader from "../../../../../shared/components/GlobalLoader/GlobalLoader";
import EmptyState from "../../../../../shared/components/EmptyState/EmptyState";
import { getFileIconStyle } from "../../../../../shared/utils/fileTypeIcon";
import { IRequestFile } from "../../../entities/types";

interface IRequestFilesDialogProps {
  visible: boolean;
  requestId?: string | number;
  files: IRequestFile[];
  loading: boolean;
  failed: boolean;
  onClose: () => void;
}

// Builds a link that opens the file in the browser, keeping # and ? in names.
const getFileViewUrl = (fileRef: string): string =>
  `${encodeURI(fileRef).replace(/#/g, "%23").replace(/\?/g, "%3F")}?web=1`;

// Popup listing the files of one request; each file opens in a new tab.
const RequestFilesDialog: React.FC<IRequestFilesDialogProps> = ({
  visible,
  requestId,
  files,
  loading,
  failed,
  onClose,
}) => {
  // Chooses between the loader, the empty or error message and the file list.
  const renderContent = (): React.ReactNode => {
    if (loading) return <GlobalLoader message="Loading files..." />;
    if (failed) return <EmptyState message="Unable to load files" />;
    if (!files.length) return <EmptyState message="No files attached" />;

    return (
      <ul className={styles.fileList}>
        {files.map((file) => {
          const { icon, color } = getFileIconStyle(file.FileLeafRef);

          return (
            <li key={file.Id}>
              <a
                className={styles.fileLink}
                href={getFileViewUrl(file.FileRef)}
                target="_blank"
                rel="noopener noreferrer"
                data-interception="off"
              >
                <i className={`fa-solid ${icon}`} style={{ color }} />
                <span className={styles.fileName}>{file.FileLeafRef}</span>
                <span className={styles.fileDate}>
                  {new Date(file.Created).toLocaleDateString("en-GB")}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <CustomDialog
      title={`Files - ${requestId ?? ""}`}
      visible={visible}
      onHide={onClose}
      size="sm"
      animate
    >
      {renderContent()}
    </CustomDialog>
  );
};

export default RequestFilesDialog;
