"use client";

import { useState, useCallback, useEffect } from "react";

export interface Post {
  _id: string;
  id: string;
  userId: string;
  title: string;
  content: string;
  researchId?: string;
  likes: string[];
  reposts: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  id: string;
  postId: string;
  userId: string;
  content: string;
  createdAt: string;
}

interface UseCommunityReturn {
  // State
  posts: Post[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchPosts: (limit?: number, offset?: number) => Promise<void>;
  createPost: (title: string, content: string, researchId?: string) => Promise<string | null>;
  deletePost: (postId: string) => Promise<boolean>;
  toggleLike: (postId: string) => Promise<{ liked: boolean; count: number } | null>;
  toggleRepost: (postId: string) => Promise<{ reposted: boolean; count: number } | null>;
  addComment: (postId: string, content: string) => Promise<string | null>;
  fetchComments: (postId: string) => Promise<Comment[]>;
  deleteComment: (postId: string, commentId: string) => Promise<boolean>;
  uploadImage: (file: File) => Promise<string | null>;
}

export function useCommunity(): UseCommunityReturn {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Fetch all posts
   */
  const fetchPosts = useCallback(async (limit: number = 50, offset: number = 0) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/posts?limit=${limit}&offset=${offset}`);
      const data = await response.json();

      if (data.success) {
        setPosts(data.posts);
      } else {
        throw new Error(data.error || "Failed to fetch posts");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch posts");
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Create a new post
   */
  const createPost = useCallback(async (
    title: string,
    content: string,
    researchId?: string
  ): Promise<string | null> => {
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, researchId }),
      });

      const data = await response.json();

      if (data.success) {
        // Refresh posts
        await fetchPosts();
        return data.postId;
      }
      throw new Error(data.error || "Failed to create post");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create post");
      return null;
    }
  }, [fetchPosts]);

  /**
   * Delete a post
   */
  const deletePost = useCallback(async (postId: string): Promise<boolean> => {
    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        setPosts(prev => prev.filter(p => p._id !== postId && p.id !== postId));
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to delete post:", err);
      return false;
    }
  }, []);

  /**
   * Toggle like on a post
   */
  const toggleLike = useCallback(async (postId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setPosts(prev => prev.map(p => {
          if ((p._id || p.id) === postId) {
            const likes = data.liked 
              ? [...(p.likes || []), "currentUser"]
              : (p.likes || []).filter(id => id !== "currentUser");
            return { ...p, likes };
          }
          return p;
        }));
        return data;
      }
      return null;
    } catch (err) {
      console.error("Failed to toggle like:", err);
      return null;
    }
  }, []);

  /**
   * Toggle repost on a post
   */
  const toggleRepost = useCallback(async (postId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}/repost`, {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        // Update local state
        setPosts(prev => prev.map(p => {
          if ((p._id || p.id) === postId) {
            const reposts = data.reposted 
              ? [...(p.reposts || []), "currentUser"]
              : (p.reposts || []).filter(id => id !== "currentUser");
            return { ...p, reposts };
          }
          return p;
        }));
        return data;
      }
      return null;
    } catch (err) {
      console.error("Failed to toggle repost:", err);
      return null;
    }
  }, []);

  /**
   * Add a comment to a post
   */
  const addComment = useCallback(async (postId: string, content: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      const data = await response.json();

      if (data.success) {
        return data.commentId;
      }
      return null;
    } catch (err) {
      console.error("Failed to add comment:", err);
      return null;
    }
  }, []);

  /**
   * Fetch comments for a post
   */
  const fetchComments = useCallback(async (postId: string): Promise<Comment[]> => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments`);
      const data = await response.json();

      if (data.success) {
        return data.comments || [];
      }
      return [];
    } catch (err) {
      console.error("Failed to fetch comments:", err);
      return [];
    }
  }, []);

  /**
   * Delete a comment
   */
  const deleteComment = useCallback(async (postId: string, commentId: string) => {
    try {
      const response = await fetch(`/api/posts/${postId}/comments?commentId=${commentId}`, {
        method: "DELETE",
      });

      const data = await response.json();
      return data.success;
    } catch (err) {
      console.error("Failed to delete comment:", err);
      return false;
    }
  }, []);

  /**
   * Upload profile image to Cloudinary
   */
  const uploadImage = useCallback(async (file: File): Promise<string | null> => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/user/upload-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        return data.url;
      }
      throw new Error(data.error || "Upload failed");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload image");
      return null;
    }
  }, []);

  return {
    posts,
    isLoading,
    error,
    fetchPosts,
    createPost,
    deletePost,
    toggleLike,
    toggleRepost,
    addComment,
    fetchComments,
    deleteComment,
    uploadImage,
  };
}

export default useCommunity;