interface BadgeProps {
  value: string;
}

export default function Badge({ value }: BadgeProps) {
  const key = value.toLowerCase();
  return (
    <span className={`badge badge-${key}`}>
      {value.replace(/_/g, " ")}
    </span>
  );
}
