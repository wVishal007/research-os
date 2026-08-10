"use client";

export const dynamic = "force-dynamic";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { BookOpen, Loader2, ArrowLeft, Globe, TrendingUp, User, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FollowButton } from "@/components/FollowButton";

export default function PublishedResearchPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [research, setResearch] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [offset, setOffset] = useState(0);
  const limit = 20;

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/auth/signin");
      return;
    }
    fetchPublishedResearch();
  }, [session, status, router]);

  const fetchPublishedResearch = async () => {
    try {
      const res = await fetch(`/api/research/published?limit=${limit}&offset=${offset}`);
      const data = await res.json();
      if (data.success) {
        setResearch(data.research);
      }
    } catch (error) {
      console.error("Error fetching published research:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="fixed inset-0 bg-gradient-to-br from-violet-900/10 via-transparent to-blue-900/10 pointer-events-none" />

      <header className="border-b border-border bg-background/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="w-4 h-4" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Published Research Feed</h1>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto space-y-6"
        >
          {research.length > 0 ? (
            research.map((item) => (
              <Card key={item.id} className="glass-card border-white/5 hover:border-violet-500/20 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-2 hover:text-violet-500 transition-colors">
                        <Link href={`/research/${item.id}`}>
                          {item.title || item.query}
                        </Link>
                      </h3>

                      {item.summary && (
                        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                          {item.summary}
                        </p>
                      )}

                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          {item.author?.image ? (
                            <Image
                              src={item.author.image}
                              alt={item.author.name}
                              width={24}
                              height={24}
                              className="w-6 h-6 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-6 h-6 rounded-full bg-violet-600 flex items-center justify-center">
                              <User className="w-3 h-3 text-white" />
                            </div>
                          )}
                          <Link
                            href={`/user/${item.author?.id}`}
                            className="hover:text-violet-500 transition-colors"
                          >
                            {item.author?.name || "Anonymous"}
                          </Link>
                          {item.authorId && item.authorId !== item.currentUserId && (
                            <FollowButton targetUserId={item.authorId} initialFollowing={false} size="sm" />
                          )}
                        </div>

                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-4 h-4" />
                          {item.confidenceScore}%
                        </span>

                        <span className="flex items-center gap-1">
                          <Globe className="w-4 h-4" />
                          {new Date(item.publishedAt || item.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <Link href={`/research/${item.id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-xl font-semibold mb-2">No Published Research Yet</h3>
              <p className="text-muted-foreground mb-4">
                Be the first to publish your research findings!
              </p>
              <Link href="/dashboard">
                <Button>Start Researching</Button>
              </Link>
            </div>
          )}
        </motion.div>
      </main>

    </div>
  );
}
