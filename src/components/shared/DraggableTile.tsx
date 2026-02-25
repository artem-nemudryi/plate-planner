interface SelectableTileProps {
  id: string;
  label: string;
  color: string;
  bgColor: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function SelectableTile({ label, color, bgColor, disabled, onClick }: SelectableTileProps) {
  return (
    <div
      onClick={onClick}
      className={`
        flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium select-none
        border-2 transition-all
        ${disabled ? 'opacity-50 cursor-default' : 'cursor-pointer'}
      `}
      style={{
        backgroundColor: bgColor,
        borderColor: color,
        color: color,
      }}
    >
      <span
        className="w-3 h-3 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      <span className="truncate flex-1">{label}</span>
    </div>
  );
}
