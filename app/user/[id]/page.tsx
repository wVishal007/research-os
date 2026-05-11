"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { User, Mail, Users, BookOpen, Loader2, ArrowLeft, TrendingUp, UserPlus, UserMinus, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ToastContainer, toast } from "@/components/Toast";

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.id as string;
  const { data: session, status } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<any>(null);
  const [followers, setFollowers] = useState<any[]>([]);
  const [following, setFollowing] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"research" | "followers" | "following">("research");

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    fetchProfile();
    checkFollowStatus();
  }, [session, status, userId, router]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/user/search?username=${userId}`);
      const data = await res.json();
      if (data.success) {
        setProfile(data.user);
        setFollowers(data.user.followers || []);
        setFollowing(data.user.following || []);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkFollowStatus = async () => {
    try {
      const res = await fetch(`/api/user/${userId}/follow`);
      const data = await res.json();
      if (data.success) {
        setIsFollowing(data.following);
      }
    } catch (error) {
      console.error("Error checking follow status:", error);
    }
  };

  const handleFollow = async () => {
    if (!session) return;
    setFollowLoading(true);
    try {
      const method = isFollowing ? "DELETE" : "POST";
      const res = await fetch(`/api/user/${userId}/follow`, { method });
      const data = await res.json();
      if (data.success) {
        setIsFollowing(!isFollowing);
        toast({ title: data.message, variant: "success" });
        fetchProfile(); // Refresh to get updated counts
      } else {
        toast({ title: data.error || "Failed to update follow status", variant: "error" });
      }
    } catch (error) {
      toast({ title: "Failed to update follow status", variant: "error" });
    } finally {
      setFollowLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">User Not Found</h2>
          <p className="text-muted-foreground mb-4">The user you're looking for doesn't exist.</p>
          <Link href="/dashboard">
            <Button>Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-blue-900/10 pointer-events-none" />

      <header className="border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">User Profile</h1>
            <div className="w-10" /> {/* Spacer for centering */}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          {/* Profile Header */}
          <Card className="glass-card border-white/5">
            <CardContent className="pt-6">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {profile.image ? (
                  <img
                    src={profile.image}
                    alt={profile.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-violet-500/20"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                    <User className="w-16 h-16 text-white" />
                  </div>
                )}

                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-3xl font-bold mb-2">{profile.name}</h2>
                  <p className="text-muted-foreground flex items-center gap-2 justify-center md:justify-start mb-4">
                    <Mail className="w-4 h-4" />
                    {profile.email}
                  </p>

                  {session?.user?.id !== userId && (
                    <Button
                      onClick={handleFollow}
                      disabled={followLoading}
                      variant={isFollowing ? "outline" : "default"}
                    >
                      {followLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : isFollowing ? (
                        <UserMinus className="w-4 h-4 mr-2" />
                      ) : (
                        <UserPlus className="w-4 h-4 mr-2" />
                      )}
                      {isFollowing ? "Unfollow" : "Follow"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
                <div className="text-center">
                  <p className="text-2xl font-bold">{profile.researchHistory?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Research</p>
                </div>
                <div className="text-center cursor-pointer" onClick={() => setActiveTab("followers")}>
                  <p className="text-2xl font-bold">{profile.followers?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Followers</p>
                </div>
                <div className="text-center cursor-pointer" onClick={() => setActiveTab("following")}>
                  <p className="text-2xl font-bold">{profile.following?.length || 0}</p>
                  <p className="text-sm text-muted-foreground">Following</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-border">
            {[
              { id: "research", label: "Research", icon: BookOpen },
              { id: "followers", label: "Followers", icon: Users },
              { id: "following", label: "Following", icon: UserPlus },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-violet-500 text-violet-500"
                    : "border-transparent hover:text-violet-500"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "research" && (
            <div className="space-y-4">
              {profile.researchHistory?.length > 0 ? (
                profile.researchHistory.map((item: any) => (
                  <Card key={item.id} className="glass-card border-white/5">
                    <CardContent className="pt-6">
                      <h3 className="text-lg font-semibold mb-2">{item.query}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          Trust: {item.trustScore}%
                        </span>
                        <span className="flex items-center gap-1">
                          <Globe className="w-4 h-4" />
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No research published yet.</p>
              )}
            </div>
          )}

          {activeTab === "followers" && (
            <div className="space-y-4">
              {followers.length > 0 ? (
                followers.map((user: any) => (
                  <Card key={user.id} className="glass-card border-white/5">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        {user.image ? (
                          <img src={user.image} className="w-12 h-12 rounded-full" alt="" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div>
                          <Link href={`/user/${user.id}`} className="font-semibold hover:text-violet-500">
                            {user.name}
                          </Link>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No followers yet.</p>
              )}
            </div>
          )}

          {activeTab === "following" && (
            <div className="space-y-4">
              {following.length > 0 ? (
                following.map((user: any) => (
                  <Card key={user.id} className="glass-card border-white/5">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-4">
                        {user.image ? (
                          <img src={user.image} className="w-12 h-12 rounded-full" alt="" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div>
                          <Link href={`/user/${user.id}`} className="font-semibold hover:text-violet-500">
                            {user.name}
                          </Link>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">Not following anyone yet.</p>
              )}
            </div>
          )}
        </motion.div>
      </main>

      <ToastContainer />
    </div>
  );
}
