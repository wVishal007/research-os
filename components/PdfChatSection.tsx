"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useSession } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText, Upload, Loader2, MessageSquare, Send, Trash2,
  CheckCircle, AlertCircle, Clock, ChevronRight, ChevronLeft, Bot, User, Paperclip, Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogHeader, DialogTitle, DialogContent, DialogFooter } from "@/components/ui/dialog";
import { toast } from "@/components/Toast";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface DocumentInfo {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  status: "processing" | "ready" | "error";
  createdAt: string;
}

export function PdfChatSection() {
  const { data: session } = useSession();
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<DocumentInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatStreaming, setChatStreaming] = useState(false);
  const [showDocList, setShowDocList] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<DocumentInfo | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const fetchDocuments = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      const data = await res.json();
      if (data.success) {
        setDocuments(data.documents);
      }
    } catch {
      toast({ title: "Failed to load documents", variant: "error" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (session) fetchDocuments();
  }, [session, fetchDocuments]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast({ title: "Only PDF files are supported", variant: "error" });
      return;
    }

    setUploading(true);
    toast({ title: `Uploading ${file.name}...`, variant: "default" });

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/documents/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.success) {
        toast({ title: `"${file.name}" uploaded successfully`, variant: "success" });
        fetchDocuments();
      } else {
        toast({ title: data.error || "Upload failed", variant: "error" });
      }
    } catch {
      toast({ title: "Upload failed", variant: "error" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const selectDocument = (doc: DocumentInfo) => {
    setSelectedDoc(doc);
    setMessages([]);
    setShowDocList(false);
  };

  const handleDelete = async (doc: DocumentInfo, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteTarget(doc);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/documents/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: `"${deleteTarget.name}" deleted`, variant: "success" });
        if (selectedDoc?.id === deleteTarget.id) {
          setSelectedDoc(null);
          setMessages([]);
        }
        fetchDocuments();
      }
    } catch {
      toast({ title: "Failed to delete document", variant: "error" });
    } finally {
      setDeleteTarget(null);
    }
  };

  const sendMessage = async () => {
    if (!chatInput.trim() || !selectedDoc || chatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);
    setChatStreaming(false);

    try {
      const res = await fetch(`/api/documents/${selectedDoc.id}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMsg }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Chat failed" }));
        toast({ title: err.error || "Chat failed", variant: "error" });
        setChatLoading(false);
        return;
      }

      setChatLoading(false);
      setChatStreaming(true);
      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      const reader = res.body?.getReader();
      if (!reader) return;

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const data = line.slice(6);
          if (data === "[DONE]") {
            setChatStreaming(false);
            continue;
          }
          try {
            const parsed = JSON.parse(data);
            if (parsed.text) {
              setMessages((prev) => {
                const next = [...prev];
                const last = next[next.length - 1];
                if (last && last.role === "assistant") {
                  next[next.length - 1] = { ...last, content: last.content + parsed.text };
                }
                return next;
              });
            }
          } catch {
            // skip malformed JSON
          }
        }
      }
    } catch {
      toast({ title: "Chat failed", variant: "error" });
      setChatLoading(false);
      setChatStreaming(false);
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const statusIcon = (status: string) => {
    switch (status) {
      case "ready": return <CheckCircle className="w-4 h-4 text-emerald-400" />;
      case "processing": return <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />;
      case "error": return <AlertCircle className="w-4 h-4 text-red-400" />;
      default: return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-[calc(100dvh-12rem)] md:h-[calc(100vh-12rem)] gap-2 md:gap-4">
      <AnimatePresence>
        {showDocList && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full md:w-80 flex-shrink-0 flex flex-col gap-3"
          >
            <div className="flex items-center justify-between md:hidden">
              <span className="text-sm font-medium" style={{ fontFamily: "var(--font-orbitron)" }}>Documents</span>
              <Button variant="ghost" size="sm" onClick={() => setShowDocList(false)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
            </div>
            <Card className="neon-card border-0 rounded-xl overflow-hidden">
              <CardContent className="p-4">
                <input
                  ref={fileRef}
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  onChange={handleUpload}
                />
                <Button
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="w-full bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
                >
                  {uploading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" />
                  )}
                  {uploading ? "Uploading..." : "Upload PDF"}
                </Button>
              </CardContent>
            </Card>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full border-2 border-cyan-500/30 border-t-cyan-500 animate-spin" />
                    <Sparkles className="w-3 h-3 text-cyan-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
                  No documents yet
                </div>
              ) : (
                documents.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => selectDocument(doc)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${
                      selectedDoc?.id === doc.id
                        ? "border-cyan-500/50 bg-cyan-500/10 shadow-[0_0_12px_-4px_rgba(6,182,212,0.3)]"
                        : "border-white/5 hover:border-white/20 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 mt-0.5 flex-shrink-0 text-cyan-400" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{doc.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {formatSize(doc.size)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {statusIcon(doc.status)}
                        <button
                          onClick={(e) => handleDelete(doc, e)}
                          className="p-1 rounded hover:bg-red-500/10 text-muted-foreground hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Card className={`flex-1 neon-card border-0 rounded-xl flex flex-col min-w-0 ${showDocList ? 'hidden md:flex' : 'flex'}`}>
        {selectedDoc ? (
          <>
            <div className="flex items-center gap-2 p-3 border-b border-white/10">
              {!showDocList && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowDocList(true)}
                  className="md:hidden"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              )}
              {showDocList && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowDocList(false)}
                  className="hidden md:inline-flex"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              )}
              <FileText className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium truncate">{selectedDoc.name}</span>
              <div className="ml-auto flex items-center gap-2">
                {statusIcon(selectedDoc.status)}
                <span className="text-xs text-muted-foreground">
                  {selectedDoc.status === "ready" ? "Ready" : selectedDoc.status}
                </span>
              </div>
            </div>

            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto p-4 space-y-4"
            >
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                  <Bot className="w-12 h-12 mb-3 opacity-30" />
                  <p className="text-sm font-medium mb-1">Ask anything about this document</p>
                  <p className="text-xs">The AI will search the PDF content to answer your questions</p>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-600 to-purple-600 flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                  )}
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      msg.role === "user"
                        ? "bg-gradient-to-r from-cyan-600 to-purple-600 text-white rounded-br-md"
                        : "bg-white/5 border border-white/10 rounded-bl-md"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content || (chatStreaming && i === messages.length - 1 ? "..." : "")}</p>
                  </div>
                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0 mt-1">
                      <User className="w-4 h-4 text-white" />
                    </div>
                  )}
                </motion.div>
              ))}
              {chatLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-600 to-purple-600 flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl rounded-bl-md px-4 py-3">
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-3 border-t border-white/10">
              <form
                onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
                className="flex gap-2"
              >
                <Input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={
                    selectedDoc.status === "ready"
                      ? "Ask about this document..."
                      : "Document is still processing..."
                  }
                  disabled={chatLoading || chatStreaming || selectedDoc.status !== "ready"}
                  className="bg-white/5 border-white/10"
                />
                <Button
                  type="submit"
                  disabled={!chatInput.trim() || chatLoading || chatStreaming || selectedDoc.status !== "ready"}
                  size="icon"
                  className="bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-700 hover:to-purple-700"
                >
                  {chatLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                </Button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
            <FileText className="w-16 h-16 mb-4 opacity-30" />
            <h3 className="text-lg font-semibold mb-2" style={{ fontFamily: "var(--font-orbitron)" }}>
              <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">PDF Research Assistant</span>
            </h3>
            <p className="text-sm max-w-md mb-6">
              Upload a research paper, document, or any PDF to ask questions about its content.
              The AI will search through the text to find relevant answers.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Paperclip className="w-3 h-3" />
              Supports PDF files up to 20MB
            </div>
          </div>
        )}
      </Card>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Document</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete &quot;{deleteTarget?.name}&quot;? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
