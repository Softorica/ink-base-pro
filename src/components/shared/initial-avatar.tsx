const FILLS = ["#e7f5f6", "#e3f8ef", "#fff6d6", "#e5f8fb", "#f3e9fa"];
const INKS = ["#04353a", "#0d3b2e", "#3d2e12", "#0c4a52", "#3b2154"];

export function InitialAvatar({ name, size = "md", online }: { name: string; size?: "sm" | "md" | "lg"; online?: boolean }) {
  const index = [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) % FILLS.length;
  const box = size === "sm" ? "size-6 text-xs" : size === "lg" ? "size-12 text-base" : "size-8 text-sm";
  return (
    <span className={`relative inline-flex ${box} items-center justify-center rounded-full font-semibold`} style={{ background: FILLS[index], color: INKS[index] }}>
      {name.slice(0, 1).toUpperCase()}
      {online === undefined ? null : <span aria-hidden="true" className={`absolute right-0 bottom-0 size-2 rounded-full ring-2 ring-background ${online ? "bg-[var(--success-strong)]" : "bg-muted-foreground"}`} />}
    </span>
  );
}
