import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { notes as notesApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import AnimatedCard from "../components/AnimatedCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { motion } from "framer-motion";

export default function NoteView() {
  const { id } = useParams();
  const [note, setNote] = useState(null);

  useEffect(() => {
    notesApi.get(id).then((res) => setNote(res.data));
  }, [id]);

  if (!note) {
    return (
      <AnimatedPage>
        <LoadingSkeleton count={3} />
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <Link
        to="/notes"
        className="inline-flex items-center gap-1 text-blue-600 text-sm mb-4 hover:gap-2 transition-all"
      >
        ← Back to Notes
      </Link>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold mb-6"
      >
        {note.title}
      </motion.h1>

      {note.summary && (
        <AnimatedCard className="p-6 mb-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <span className="text-lg">✨</span> AI Summary
          </h2>
          <p className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
            {note.summary.content}
          </p>
        </AnimatedCard>
      )}

      <AnimatedCard className="p-6">
        <h2 className="font-semibold mb-4 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-gray-400" />
          Full Content
        </h2>
        <div className="text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-[60vh] overflow-y-auto">
          {note.content}
        </div>
      </AnimatedCard>
    </AnimatedPage>
  );
}
