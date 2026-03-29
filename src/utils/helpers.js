export const short = (pk) => {
  if (!pk) return "—";
  const s = typeof pk === "string" ? pk : pk.toString();
  return `${s.slice(0, 4)}...${s.slice(-4)}`;
};