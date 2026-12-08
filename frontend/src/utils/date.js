export function formatDate(
  date,
  {
    fallback = "N/A",
    locale = "en-US",
    month = "short",
    day = "2-digit",
    year = "numeric",
  } = {}
) {
  if (!date) return fallback;

  return new Date(date).toLocaleDateString(locale, {
    month,
    day,
    year,
  });
}

export function formatRelativeTime(date) {
  const difference = Date.now() - new Date(date).getTime();

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hr ago`;
  if (days === 1) return "Yesterday";

  return `${days} days ago`;
}

export function formatRelativeOrExact(date) {
  const diffMs = Date.now() - new Date(date).getTime();
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffDays <= 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays <= 6) return `${diffDays} days ago`;

  return formatDate(date, { day: "numeric" });
}

