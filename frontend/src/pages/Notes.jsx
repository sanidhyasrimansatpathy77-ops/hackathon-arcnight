import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { notes as notesApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import AnimatedCard from "../components/AnimatedCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { motion } from "framer-motion";

export default function Notes() {
  const [notesList, setNotesList] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    notesApi.getAll().then((res) => setNotesList(res.data));
  }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await notesApi.upload(formData);
      setNotesList((prev) => [res.data.note, ...prev]);
    } catch (err) {
      alert(err.response?.data?.error || "Upload failed");
    }
    setUploading(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleUpload(file);
  };

  const handleDelete = async (id) => {
    await notesApi.delete(id);
    setNotesList((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <AnimatedPage>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-6"
      >
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Notes
        </h1>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`mb-6 p-8 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all duration-200 ${
          dragOver
            ? "border-blue-500 bg-blue-50 scale-[1.02]"
            : "border-gray-300 hover:border-blue-400 hover:bg-gray-50/50"
        }`}
      >
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,.txt,.md"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files[0])}
          disabled={uploading}
        />
        <motion.div
          animate={uploading ? { rotate: 360 } : {}}
          transition={uploading ? { repeat: Infinity, duration: 2, ease: "linear" } : {}}
          className="text-4xl mb-3"
        >
          {uploading ? "⏳" : "📄"}
        </motion.div>
        <p className="font-medium text-gray-700">
          {uploading ? "Uploading..." : dragOver ? "Drop your file here" : "Upload PDF, TXT, or Markdown"}
        </p>
        <p className="text-sm text-gray-400 mt-1">Click or drag and drop</p>
      </motion.div>

      {notesList.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <div className="text-5xl mb-4">📝</div>
          <p className="text-lg font-medium text-gray-500 mb-1">No notes yet</p>
          <p className="text-sm">Upload a file to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notesList.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <AnimatedCard className="p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-sm font-medium shadow-sm">
                    {note.title[0]?.toUpperCase()}
                  </div>
                  <div>
                    <Link
                      to={`/notes/${note.id}`}
                      className="font-medium text-gray-900 hover:text-blue-600 transition-colors"
                    >
                      {note.title}
                    </Link>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {new Date(note.createdAt).toLocaleDateString()} · {note.fileType}
                      {note.summary && " · ✨ Summarized"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleDelete(note.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors p-2"
                >
                  ✕
                </button>
              </AnimatedCard>
            </motion.div>
          ))}
        </div>
      )}
    </AnimatedPage>
  );
}
