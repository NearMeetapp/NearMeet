import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export interface AvatarGroupUser {
  id: string;
  name: string;
  image?: string | null;
}

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  users: AvatarGroupUser[];
  max?: number;
  size?: "sm" | "default" | "lg";
}

const sizeClasses = {
  sm: "h-7 w-7 text-[10px] ring-2",
  default: "h-9 w-9 text-xs ring-2",
  lg: "h-11 w-11 text-sm ring-2",
};

export function AvatarGroup({
  users,
  max = 4,
  size = "default",
  className,
  ...props
}: AvatarGroupProps) {
  const visible = users.slice(0, max);
  const overflow = users.length - max;

  return (
    <div
      className={cn("flex -space-x-2", className)}
      role="group"
      aria-label={`${users.length} participants`}
      {...props}
    >
      {visible.map((user) => (
        <Avatar
          key={user.id}
          className={cn(sizeClasses[size], "ring-background")}
          title={user.name}
        >
          {user.image && <AvatarImage src={user.image} alt={user.name} />}
          <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
        </Avatar>
      ))}
      {overflow > 0 && (
        <div
          className={cn(
            sizeClasses[size],
            "flex items-center justify-center rounded-full bg-muted font-medium ring-background",
          )}
          aria-label={`${overflow} more participants`}
        >
          +{overflow}
        </div>
      )}
    </div>
  );
}
