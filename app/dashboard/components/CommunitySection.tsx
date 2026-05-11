"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCommunity, Post, Comment } from "@/app/dashboard/hooks/useCommunity";
import { Heart, MessageCircle, Repeat2, Trash2, Send, Image, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function CommunitySection() {
  const { data: session } = useSession();
  const {
    posts,
    isLoading,
    createPost,
    deletePost,
    toggleLike,
    toggleRepost,
    addComment,
    fetchComments,
    deleteComment,
    fetchPosts,
  } = useCommunity();

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [expandedComments, setExpandedComments] = useState<Record<string, Comment[]>>({});
  const [loadingComments, setLoadingComments] = useState<Record<string, boolean>>({});
  const [newComments, setNewComments] = useState<Record<string, string>>({});
  const [userId] = useState<string>("currentUser");

  // Fetch posts on mount
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Handle post creation
  const handleCreatePost = async () => {
    if (!newTitle.trim() || !newContent.trim()) return;

    setIsPosting(true);
    const postId = await createPost(newTitle, newContent);
    
    if (postId) {
      setNewTitle("");
      setNewContent("");
    }
    setIsPosting(false);
  };

  // Handle like
  const handleLike = async (postId: string) => {
    await toggleLike(postId);
  };

  // Handle repost
  const handleRepost = async (postId: string) => {
    await toggleRepost(postId);
  };

  // Load comments for a post
  const loadComments = async (postId: string) => {
    if (expandedComments[postId]) {
      setExpandedComments(prev => {
        const next = { ...prev };
        delete next[postId];
        return next;
      });
      return;
    }

    setLoadingComments(prev => ({ ...prev, [postId]: true }));
    const comments = await fetchComments(postId);
    setExpandedComments(prev => ({ ...prev, [postId]: comments }));
    setLoadingComments(prev => ({ ...prev, [postId]: false }));
  };

  // Submit comment
  const handleSubmitComment = async (postId: string) => {
    const content = newComments[postId]?.trim();
    if (!content) return;

    const commentId = await addComment(postId, content);
    if (commentId) {
      setNewComments(prev => ({ ...prev, [postId]: "" }));
      // Refresh comments
      const comments = await fetchComments(postId);
      setExpandedComments(prev => ({ ...prev, [postId]: comments }));
    }
  };

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Community</h2>
          <p className="text-sm text-muted-foreground">
            Share research, insights, and discoveries
          </p>
        </div>
      </div>

      {/* Create Post Form */}
      <Card className="glass-card border-white/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Create Post</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Post title..."
            className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg focus:border-violet-500 focus:outline-none"
          />
          <Textarea
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            placeholder="What's on your mind? Share your research findings, insights, or questions..."
            className="min-h-[100px] bg-white/5 border-white/10"
          />
          <div className="flex justify-end">
            <Button
              onClick={handleCreatePost}
              disabled={!newTitle.trim() || !newContent.trim() || isPosting}
            >
              {isPosting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Posting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Post
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-violet-500" />
          </div>
        ) : posts.length === 0 ? (
          <Card className="glass-card border-white/5">
            <CardContent className="py-8 text-center text-muted-foreground">
              No posts yet. Be the first to share!
            </CardContent>
          </Card>
        ) : (
          posts.map((post) => (
            <Card key={post._id || post.id} className="glass-card border-white/5">
              <CardContent className="pt-4">
                {/* Post Header */}
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                      <AvatarImage src={session?.user?.image || ""} />
                      <AvatarFallback className="bg-violet-600">
                        {session?.user?.name?.[0] || "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{session?.user?.name || "Anonymous"}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(post.createdAt)}
                      </p>
                    </div>
                  </div>
                  {post.userId === userId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deletePost(post._id || post.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>

                {/* Post Title */}
                <h3 className="font-bold text-lg mb-2">{post.title}</h3>

                {/* Post Content */}
                <p className="text-muted-foreground mb-4 whitespace-pre-wrap">
                  {post.content}
                </p>

                {/* Post Actions */}
                <div className="flex items-center gap-4 pt-3 border-t border-white/5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLike(post._id || post.id)}
                    className={post.likes?.includes(userId) ? "text-red-500" : ""}
                  >
                    <Heart
                      className={`w-4 h-4 mr-1 ${post.likes?.includes(userId) ? "fill-current" : ""}`}
                    />
                    {post.likes?.length || 0}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRepost(post._id || post.id)}
                    className={post.reposts?.includes(userId) ? "text-green-500" : ""}
                  >
                    <Repeat2 className="w-4 h-4 mr-1" />
                    {post.reposts?.length || 0}
                  </Button>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => loadComments(post._id || post.id)}
                  >
                    {loadingComments[post._id || post.id] ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <MessageCircle className="w-4 h-4 mr-1" />
                    )}
                    {expandedComments[post._id || post.id]?.length || "Comments"}
                  </Button>
                </div>

                {/* Comments Section */}
                {expandedComments[post._id || post.id] && (
                  <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                    {/* Comment Input */}
                    <div className="flex gap-2">
                      <Textarea
                        value={newComments[post._id || post.id] || ""}
                        onChange={(e) => setNewComments(prev => ({
                          ...prev,
                          [post._id || post.id]: e.target.value,
                        }))}
                        placeholder="Write a comment..."
                        className="min-h-[60px] bg-white/5 border-white/10"
                      />
                      <Button
                        size="sm"
                        onClick={() => handleSubmitComment(post._id || post.id)}
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>

                    {/* Comments List */}
                    {expandedComments[post._id || post.id].map((comment) => (
                      <div
                        key={comment._id || comment.id}
                        className="flex gap-3 p-3 bg-white/5 rounded-lg"
                      >
                        <Avatar className="w-8 h-8">
                          <AvatarFallback className="bg-gray-600 text-xs">
                            {comment.userId.slice(0, 1).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">User</span>
                            <span className="text-xs text-muted-foreground">
                              {formatDate(comment.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm mt-1">{comment.content}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default CommunitySection;