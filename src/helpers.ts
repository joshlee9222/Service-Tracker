import { Experience } from "./schema";

const get_exp_date = (exp: Experience) => {
  const [year, month, day] = exp.time
    .split("T")[0]
    .split("-");
  return `${month}/${day}/${year}`;
};

// Parses "mm/dd", "mm/dd/yy" or "mm/dd/yyyy". Returns null if it isn't a real date.
const parse_date = (text: string): Date | null => {
  const match = text.trim().match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2}|\d{4}))?$/);
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  let year = match[3] ? Number(match[3]) : new Date().getFullYear();
  if (match[3]?.length == 2) year += 2000;
  // Assume middle of the day so no funky timezone stuff happens
  const date = new Date(year, month - 1, day, 12);
  // Date rolls impossible days over (2/31 -> 3/3), so check nothing moved
  if (date.getMonth() != month - 1 || date.getDate() != day) return null;
  return date;
};

const get_exp_duration_pretty = (exp: Experience) => {
  return (
    (exp.duration / 60).toFixed(1).replace(".0", "") +
    " hour" +
    (exp.duration == 60 ? "" : "s")
  );
};

const hours_text = (minutes: number) => {
  return (
    (minutes / 60).toFixed(1).replace(".0", "") +
    " hour" +
    (minutes == 60 ? "" : "s")
  );
};

export { parse_date, hours_text, get_exp_date, get_exp_duration_pretty };
