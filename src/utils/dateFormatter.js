// src/utils/dateFormatter.js
export const formatDate = (isoString) => {
  if (!isoString) return "Tanggal tidak valid";

  return new Date(isoString).toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatShortDate = (isoString) => {
  if (!isoString) return "-";

  return new Date(isoString).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};
