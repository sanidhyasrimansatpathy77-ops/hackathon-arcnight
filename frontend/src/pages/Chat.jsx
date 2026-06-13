import { useState, useEffect, useRef } from "react";
import { chat as chatApi, notes as notesApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import { motion, AnimatePresence } from "framer-motion";

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [notesList, setNotesList] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    Promise.all([chatApi.history(), notesApi.getAll()]).then(
      ([historyRes, notesRes]) => {
        const history = [];
        historyRes.data.reverse().forEach((item) => {
          history.push({
            text: item.message,
            role: "user",
            id: `user-${item.id}`,
          });
          history.push({
            text: item.response,
            role: "assistant",
            id: `asst-${item.id}`,
          });
        });
        setMessages(history);
        setNotesList(notesRes.data);
      }
    );
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    setSending(true);
    const userMsg = { text: input, role: "user", id: Date.now() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    // Show typing indicator
    const typingId = "typing-" + Date.now();
    setMessages((prev) => [
      ...prev,
      { text: "typing", role: "typing", id: typingId },
    ]);

    try {
      const res = await chatApi.send({
        message: input,
        noteId: selectedNoteId || undefined,
      });
      setMessages((prev) =>
        prev
          .filter((m) => m.id !== typingId)
          .concat({
            text: res.data.response,
            role: "assistant",
            id: `resp-${res.data.id}`,
          })
      );
    } catch {
      setMessages((prev) =>
        prev.filter((m) => m.id !== typingId).concat({
          text: "Error getting response. Check your AI provider in .env",
          role: "assistant",
          id: "error",
        })
      );
    }
    setSending(false);
  };

  return (
    <AnimatedPage className="flex flex-col h-[calc(100vh-5rem)]">
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
      >
        Chat with Notes
      </motion.h1>

      <motion.select
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl mb-4 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all bg-white"
        value={selectedNoteId}
        onChange={(e) => setSelectedNoteId(e.target.value)}
      >
        <option value="">Chat with AI (no note context)</option>
        {notesList.map((n) => (
          <option key={n.id} value={n.id}>
            {n.title}
          </option>
        ))}
      </motion.select>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {messages.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">💬</div>
            <p className="text-lg font-medium text-gray-500 mb-1">
              Ask a question about your notes
            </p>
            <p className="text-sm">
              Select a note above for context, or chat generally
            </p>
          </div>
        )}

        <AnimatePresence>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.role === "typing" ? (
                <div className="bg-white border rounded-2xl px-5 py-3">
                  <div className="flex gap-1.5">
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, ease: "easeInOut" }}
                      className="w-2 h-2 bg-gray-400 rounded-full"
                    />
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0.15, ease: "easeInOut" }}
                      className="w-2 h-2 bg-gray-400 rounded-full"
                    />
                    <motion.div
                      animate={{ y: [0, -6, 0] }}
                      transition={{ repeat: Infinity, duration: 0.8, delay: 0.3, ease: "easeInOut" }}
                      className="w-2 h-2 bg-gray-400 rounded-full"
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={`max-w-[70%] p-3.5 rounded-2xl ${
                    m.role === "user"
                      ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                      : "bg-white border shadow-sm"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap leading-relaxed">
                    {m.text}
                  </p>
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Ask a question..."
          className="flex-1 px-4 py-3 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all bg-white/80"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !sending && handleSend()}
        />
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSend}
          disabled={sending || !input.trim()}
          className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-lg transition-all disabled:opacity-50"
        >
          Send
        </motion.button>
      </div>
    </AnimatedPage>
  );
}
