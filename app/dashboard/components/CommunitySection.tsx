"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCommunity, Post, Comment } from "@/app/dashboard/hooks/useCommunity";
import { Heart, MessageCircle, Repeat2, Trash2, Send, Image, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogFooter } from "@/components/ui/dialog";

export function CommunitySection() {
  const { data: session } = useSession();
  const {
    posts, isLoading, createPost, deletePost, toggleLike, toggleRepost,
    addComment, fetchComments, deleteComment, fetchPosts,
  } = useCommunity();

  const userId = session?.user?.id || "";
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Record<string, Comment[]>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [newComments, setNewComments] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const handleCreatePost = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    setIsPosting(true);
    const postId = await createPost(newTitle, newContent);
    if (postId) { setNewTitle(""); setNewContent(""); }
    setIsPosting(false);
  };

  const handleLike = async (postId: string) => { await toggleLike(postId); };
  const handleRepost = async (postId: string) => { await toggleRepost(postId); };

  const loadComments = async (postId: string) => {
    if (expandedComments[postId]) {
      setExpandedComments(prev => { const next = { ...prev }; delete next[postId]; return next; });
      return;
    }
    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    const comments = await fetchComments(postId);
    setExpandedComments(prev => ({ ...prev, [postId]: comments }));
    setLoadingComments(prev => ({ ...prev, [postId]: false }));
  };

  const handleSubmitComment = async (postId: string) => {
    const content = newComments[postId]?.trim();
    if (!content) return;
    const commentId = await addComment(postId, content);
    if (commentId) {
      setNewComments(prev => ({ ...prev, [postId]: "" }));
      const comments = await fetchComments(postId);
      setExpandedComments(prev => ({ ...prev, [postId]: comments }));
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-orbitron)" }}>
            <span className="bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent">Community</span>
          </h2>
          <p className="text-sm text-muted-foreground">Share research, insights, and discoveries</p>
        </div>
      </div>

      {/* Create Post */}
      <div className="neon-card rounded-xl p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-medium" style={{ fontFamily: "var(--font-orbitron)" }}>New Post</span>
        </div>
        <input type="text" value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Post title..." className="neon-input w-full px-4 py-2" />
        <Textarea value={newContent} onChange={(e) => setNewContent(e.target.value)}
          placeholder="What's on your mind? Share your research findings, insights, or questions..."
          className="min-h-[100px] bg-white/5 border-white/10" />
        <div className="flex justify-end">
          <Button onClick={handleCreatePost} disabled={!newTitle.trim() || !newContent.trim() || isPosting}
            className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700">
            {isPosting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Posting...</> : <><Send className="w-4 h-4 mr-2" /> Post</>}
          </Button>
        </div>
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="relative">
              <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
              <Sparkles className="w-3 h-3 text-violet-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
          </div>
        ) : posts.length === 0 ? (
          <div className="neon-card rounded-xl p-8 text-center text-muted-foreground">
            <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No posts yet. Be the first to share!</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post._id || post.id} className="neon-card rounded-xl p-4">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10 ring-1 ring-purple-500/30">
                    <AvatarImage src={session?.user?.image || ""} />
                    <AvatarFallback className="bg-gradient-to-br from-violet-600 to-purple-600">
                      {session?.user?.name?.[0] || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{session?.user?.name || "Anonymous"}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(post.createdAt)}</p>
                  </div>
                </div>
                {post.userId === userId && (
                  <Button variant="ghost" size="sm" onClick={() => setDeleteTarget(post)}
                    className="text-muted-foreground hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
              <h3 className="font-bold text-lg mb-2">{post.title}</h3>
              <p className="text-muted-foreground mb-4 whitespace-pre-wrap text-sm">{post.content}</p>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-3 border-t border-white/5">
                <Button variant="ghost" size="sm" onClick={() => handleLike(post._id || post.id)}
                  className={post.likes?.includes(userId) ? "text-pink-400" : "text-muted-foreground hover:text-pink-400"}>
                  <Heart className={`w-4 h-4 mr-1 ${post.likes?.includes(userId) ? "fill-current" : ""}`} />
                  {post.likes?.length || 0}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleRepost(post._id || post.id)}
                  className={post.reposts?.includes(userId) ? "text-emerald-400" : "text-muted-foreground hover:text-emerald-400"}>
                  <Repeat2 className="w-4 h-4 mr-1" />
                  {post.reposts?.length || 0}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => loadComments(post._id || post.id)}
                  className="text-muted-foreground hover:text-cyan-400">
                  {loadingComments[post._id || post.id] ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageCircle className="w-4 h-4 mr-1" />}
                  {expandedComments[post._id || post.id]?.length || "Comments"}
                </Button>
              </div>

              {/* Comments */}
              {expandedComments[post._id || post.id] && (
                <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                  <div className="flex gap-2">
                    <Textarea value={newComments[post._id || post.id] || ""}
                      onChange={(e) => setNewComments(prev => ({ ...prev, [post._id || post.id]: e.target.value }))}
                      placeholder="Write a comment..." className="min-h-[60px] bg-white/5 border-white/10" />
                    <Button size="sm" onClick={() => handleSubmitComment(post._id || post.id)}
                      className="bg-gradient-to-r from-violet-600 to-purple-600">
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                  {expandedComments[post._id || post.id].map((comment) => (
                    <div key={comment._id || comment.id} className="flex gap-3 p-3 bg-white/5 rounded-lg">
                      <Avatar className="w-8 h-8">
                        <AvatarFallback className="bg-gray-600 text-xs">{comment.userId.slice(0, 1).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">User</span>
                          <span className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</span>
                        </div>
                        <p className="text-sm mt-1">{comment.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Post</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete &quot;{deleteTarget?.title}&quot;? This cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={async () => { if (deleteTarget) { await deletePost(deleteTarget._id || deleteTarget.id); setDeleteTarget(null); } }}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default CommunitySection;
