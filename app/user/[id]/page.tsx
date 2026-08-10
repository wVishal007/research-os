"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { User, Mail, Loader2, ArrowLeft, TrendingUp, Globe, Users, BookOpen, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FollowButton } from "@/components/FollowButton";

export default function UserProfilePage() {
  const params = useParams();
  const userId = params.id as string;
  const { data: session, status } = useSession();
  const router = useRouter();

  const [profile, setProfile] = useState<any>(null);
  const [followersList, setFollowersList] = useState<any[]>([]);
  const [followingList, setFollowingList] = useState<any[]>([]);
  const [researchHistory, setResearchHistory] = useState<any[]>([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"research" | "followers" | "following">("research");

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(`/api/user/${userId}/profile`);
      const data = await res.json();
      if (data.success) {
        setProfile(data.user);
        setResearchHistory(data.researchHistory || []);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const checkFollowStatus = useCallback(async () => {
    try {
      const res = await fetch(`/api/user/${userId}/follow`);
      const data = await res.json();
      if (data.success) {
        setIsFollowing(data.following);
      }
    } catch {
      // Not critical
    }
  }, [userId]);

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    fetchProfile();
    checkFollowStatus();
  }, [session, status, userId, router, fetchProfile, checkFollowStatus]);

  useEffect(() => {
    if (activeTab === "followers") {
      fetch(`/api/user/${userId}/followers`)
        .then((r) => r.json())
        .then((data) => { if (data.success) setFollowersList(data.followers || []); })
        .catch(() => {});
    } else if (activeTab === "following") {
      fetch(`/api/user/${userId}/following`)
        .then((r) => r.json())
        .then((data) => { if (data.success) setFollowingList(data.following || []); })
        .catch(() => {});
    }
  }, [activeTab, userId]);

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
          <p className="text-muted-foreground mb-4">The user you&apos;re looking for doesn&apos;t exist.</p>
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
            <div className="w-10" />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          <Card className="glass-card border-white/5">
            <div className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row items-center gap-6">
                {profile.image ? (
                  <Image
                    src={profile.image}
                    alt={profile.name}
                    width={128}
                    height={128}
                    className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-violet-500/20"
                  />
                ) : (
                  <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-violet-600 to-purple-600 flex items-center justify-center">
                    <User className="w-12 h-12 md:w-16 md:h-16 text-white" />
                  </div>
                )}

                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-2xl md:text-3xl font-bold mb-1">{profile.name}</h2>
                  <p className="text-muted-foreground flex items-center gap-2 justify-center md:justify-start mb-4">
                    <Mail className="w-4 h-4" />
                    {profile.email}
                  </p>

                  <div className="flex justify-center md:justify-start">
                    <FollowButton
                      targetUserId={userId}
                      initialFollowing={isFollowing}
                      onToggle={setIsFollowing}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-border">
                <button onClick={() => setActiveTab("research")} className="text-center group">
                  <p className="text-2xl font-bold group-hover:text-violet-400 transition-colors">
                    {researchHistory.length}
                  </p>
                  <p className="text-sm text-muted-foreground">Research</p>
                </button>
                <button onClick={() => setActiveTab("followers")} className="text-center group">
                  <p className="text-2xl font-bold group-hover:text-violet-400 transition-colors">
                    {profile.followers?.length || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Followers</p>
                </button>
                <button onClick={() => setActiveTab("following")} className="text-center group">
                  <p className="text-2xl font-bold group-hover:text-violet-400 transition-colors">
                    {profile.following?.length || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">Following</p>
                </button>
              </div>
            </div>
          </Card>

          <div className="flex gap-2 border-b border-border">
            {[
              { id: "research" as const, label: "Research", icon: BookOpen },
              { id: "followers" as const, label: "Followers", icon: Users },
              { id: "following" as const, label: "Following", icon: UserPlus },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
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

          {activeTab === "research" && (
            <div className="space-y-4">
              {researchHistory.length > 0 ? (
                researchHistory.map((item: any) => (
                  <Card key={item.id} className="glass-card border-white/5">
                    <div className="p-6">
                      <Link href={`/research/${item.id}`}>
                        <h3 className="text-lg font-semibold mb-2 hover:text-violet-400 transition-colors">{item.query}</h3>
                      </Link>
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
                    </div>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No research published yet.</p>
              )}
            </div>
          )}

          {activeTab === "followers" && (
            <div className="space-y-4">
              {followersList.length > 0 ? (
                followersList.map((user: any) => (
                  <Card key={user.id} className="glass-card border-white/5">
                    <div className="p-4">
                      <div className="flex items-center gap-4">
                        {user.image ? (
                          <Image src={user.image} width={48} height={48} className="w-12 h-12 rounded-full object-cover" alt="" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <Link href={`/user/${user.id}`} className="font-semibold hover:text-violet-500">
                            {user.name}
                          </Link>
                          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                        </div>
                        <FollowButton targetUserId={user.id} initialFollowing={false} size="sm" />
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No followers yet.</p>
              )}
            </div>
          )}

          {activeTab === "following" && (
            <div className="space-y-4">
              {followingList.length > 0 ? (
                followingList.map((user: any) => (
                  <Card key={user.id} className="glass-card border-white/5">
                    <div className="p-4">
                      <div className="flex items-center gap-4">
                        {user.image ? (
                          <Image src={user.image} width={48} height={48} className="w-12 h-12 rounded-full object-cover" alt="" />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center">
                            <User className="w-6 h-6 text-white" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <Link href={`/user/${user.id}`} className="font-semibold hover:text-violet-500">
                            {user.name}
                          </Link>
                          <p className="text-sm text-muted-foreground truncate">{user.email}</p>
                        </div>
                        <FollowButton targetUserId={user.id} initialFollowing={true} size="sm" />
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">Not following anyone yet.</p>
              )}
            </div>
          )}
        </motion.div>
      </main>

    </div>
  );
}
