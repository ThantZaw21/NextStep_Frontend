import { getStatusInfo } from "./statusStyles";

export default function StatusBadge({ status }) {
  const style = getStatusInfo(status);

  return (
    <span
      className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold"
      style={{
        color: style.color,
        backgroundColor: `${style.color}12`,
        borderColor: `${style.color}40`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: style.color }}
      />
      {style.label}
    </span>
  );
}
