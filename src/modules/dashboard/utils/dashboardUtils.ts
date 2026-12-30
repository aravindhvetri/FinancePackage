export const getDueStatus = (scheduledDate?: string | Date): string => {
  if (!scheduledDate) return "-";

  const today = new Date();
  const target = new Date(scheduledDate);

  // remove time
  today.setHours(0, 0, 0, 0);
  target.setHours(0, 0, 0, 0);

  const diffTime = target.getTime() - today.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Due today";

  if (diffDays === 1) return "Due tomorrow";

  if (diffDays > 1 && diffDays < 30) return `Due in ${diffDays} days`;

  if (diffDays >= 30) {
    const months = Math.floor(diffDays / 30);
    const days = diffDays % 30;
    return `Due in ${months} month(s) ${days} day(s)`;
  }

  if (diffDays < 0) return `Overdue by ${Math.abs(diffDays)} day(s)`;

  return "-";
};
