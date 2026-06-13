import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { quiz as quizApi, notes as notesApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import AnimatedCard from "../components/AnimatedCard";
import { motion } from "framer-motion";

export default function Quiz() {
  const [quizzes, setQuizzes] = useState([]);
  const [notesList, setNotesList] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState("");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(5);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState("generate");

  useEffect(() => {
    quizApi.getAll().then((res) => setQuizzes(res.data));
    notesApi.getAll().then((res) => setNotesList(res.data));
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await quizApi.generate({
        noteId: selectedNoteId || undefined,
        topic: topic || undefined,
        questionCount: count,
      });
      setQuizzes((prev) => [res.data, ...prev]);
      setTopic("");
      setActiveTab("history");
    } catch (err) {
      alert(err.response?.data?.error || "Generation failed");
    }
    setGenerating(false);
  };

  return (
    <AnimatedPage>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
      >
        Quiz Generator
      </motion.h1>

      <div className="flex gap-2 mb-6">
        {["generate", "history"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              activeTab === tab
                ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md"
                : "bg-white text-gray-600 hover:bg-gray-100 border"
            }`}
          >
            {tab === "generate" ? "Generate New" : "Quiz History"}
          </button>
        ))}
      </div>

      {activeTab === "generate" && (
        <AnimatedCard className="p-6 mb-6">
          <h2 className="font-semibold mb-4">Create a Quiz</h2>
          <div className="space-y-3">
            <select
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all bg-white"
              value={selectedNoteId}
              onChange={(e) => setSelectedNoteId(e.target.value)}
            >
              <option value="">Base on a note (optional)</option>
              {notesList.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Or enter a topic..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
            <div className="flex items-center gap-3">
              <label className="text-sm text-gray-600 font-medium">Questions:</label>
              <input
                type="number"
                min={1}
                max={20}
                className="w-20 px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-center"
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onClick={handleGenerate}
              disabled={generating || (!selectedNoteId && !topic)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50"
            >
              {generating ? (
                <span className="flex items-center gap-2">
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  >
                    ⏳
                  </motion.span>
                  Generating...
                </span>
              ) : (
                "Generate Quiz"
              )}
            </motion.button>
          </div>
        </AnimatedCard>
      )}

      {activeTab === "history" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-3"
        >
          {quizzes.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <div className="text-5xl mb-4">❓</div>
              <p className="text-lg font-medium text-gray-500 mb-1">No quizzes yet</p>
              <p className="text-sm">Generate your first quiz!</p>
            </div>
          ) : (
            quizzes.map((q, i) => (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link to={`/quiz/${q.id}`}>
                  <AnimatedCard className="p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-gray-900">{q.title}</p>
                      <p className="text-sm text-gray-400 mt-0.5">
                        {q.questions?.length || 0} questions
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      {q.attempts?.[0] && (
                        <span
                          className={`text-sm font-semibold px-2.5 py-1 rounded-lg ${
                            q.attempts[0].score >= 60
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {q.attempts[0].score}%
                        </span>
                      )}
                      <span className="text-gray-400">→</span>
                    </div>
                  </AnimatedCard>
                </Link>
              </motion.div>
            ))
          )}
        </motion.div>
      )}
    </AnimatedPage>
  );
}
