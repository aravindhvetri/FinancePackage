export const getFileIconStyle = (fileName: string) => {
  const name = fileName.toLowerCase();

  if (name.endsWith(".pdf")) return { icon: "fa-file-pdf", color: "#E53935" };
  if (
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg")
  )
    return { icon: "fa-file-image", color: "#43A047" };
  if (name.endsWith(".xls") || name.endsWith(".xlsx"))
    return { icon: "fa-file-excel", color: "#2E7D32" };
  if (name.endsWith(".doc") || name.endsWith(".docx"))
    return { icon: "fa-file-word", color: "#1565C0" };

  return { icon: "fa-file", color: "#546E7A" };
};
