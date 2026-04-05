const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
};

export const formatTaskDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString("en-US", DATE_FORMAT_OPTIONS);
