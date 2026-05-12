"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { Loader2, UserPlus, UserCheck } from "lucide-react";
import { toast } from "@/components/Toast";

interface FollowButtonProps {
  targetUserId: string;
  initialFollowing: boolean;
  onToggle?: (isFollowing: boolean) => void;
  size?: "sm" | "md";
}

export function FollowButton({ targetUserId, initialFollowing, onToggle, size = "md" }: FollowButtonProps) {
  const { data: session } = useSession();
  const [isFollowing, setIsFollowing] = useState(initialFollowing);
  const [loading, setLoading] = useState(false);
  const [hover, setHover] = useState(false);

  if (!session || session.user?.id === targetUserId) return null;

  const handleClick = async () => {
    if (!session) return;
    setLoading(true);
    try {
      const method = isFollowing ? "DELETE" : "POST";
      const res = await fetch(`/api/user/${targetUserId}/follow`, { method });
      const data = await res.json();
      if (data.success) {
        setIsFollowing(!isFollowing);
        toast({ title: data.message, variant: "success" });
        onToggle?.(!isFollowing);
      } else {
        toast({ title: data.error || "Failed to update", variant: "error" });
      }
    } catch {
      toast({ title: "Something went wrong", variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const sizeStyles = size === "sm"
    ? "px-3 py-1.5 text-xs rounded-lg"
    : "px-5 py-2 text-sm rounded-xl";

  if (isFollowing) {
    return (
      <button
        onClick={handleClick}
        disabled={loading}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={`${sizeStyles} font-semibold transition-all duration-200 border ${
          hover
            ? "border-red-500/50 bg-red-500/10 text-red-400"
            : "border-violet-500/30 bg-violet-500/10 text-violet-400"
        }`}
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin mx-auto" />
        ) : (
          <span className="flex items-center gap-1.5">
            <UserCheck className="w-4 h-4" />
            {hover ? "Unfollow" : "Following"}
          </span>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`${sizeStyles} font-semibold transition-all duration-200 bg-violet-600 hover:bg-violet-500 text-white`}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin mx-auto" />
      ) : (
        <span className="flex items-center gap-1.5">
          <UserPlus className="w-4 h-4" />
          Follow
        </span>
      )}
    </button>
  );
}
