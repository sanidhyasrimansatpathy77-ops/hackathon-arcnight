import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { progress as progressApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import AnimatedCard from "../components/AnimatedCard";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { motion } from "framer-motion";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    progressApi.dashboard().then((res) => setData(res.data));
  }, []);

  if (!data) {
    return (
      <AnimatedPage>
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        <LoadingSkeleton count={4} />
      </AnimatedPage>
    );
  }

  const stats = [
    { label: "Notes", value: data.notesCount, icon: "📝", color: "from-blue-500 to-blue-600" },
    { label: "Quizzes", value: data.quizzesCount, icon: "❓", color: "from-purple-500 to-purple-600" },
    { label: "Attempts", value: data.totalAttempts, icon: "🎯", color: "from-green-500 to-green-600" },
    { label: "Avg Score", value: `${data.avgScore}%`, icon: "📈", color: "from-amber-500 to-amber-600" },
  ];

  return (
    <AnimatedPage>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
      >
        Dashboard
      </motion.h1>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-4 gap-5 mb-8"
      >
        {stats.map((s) => (
          <motion.div key={s.label} variants={item}>
            <AnimatedCard className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg shadow-sm`}>
                  {s.icon}
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </AnimatedCard>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-2 gap-6">
        <AnimatedCard className="p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500" />
            Recent Activity
          </h2>
          {data.attempts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-400 mb-3">No quiz attempts yet</p>
              <Link
                to="/quiz"
                className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-shadow duration-200"
              >
                Take a Quiz
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {data.attempts.slice(0, 5).map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex justify-between items-center p-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <span className="text-sm text-gray-700">{a.quiz?.title || "Quiz"}</span>
                  <span
                    className={`text-sm font-semibold px-2.5 py-1 rounded-lg ${
                      a.score >= 60
                        ? "bg-green-100 text-green-700"
                        : "bg-red-100 text-red-700"
                    }`}
                  >
                    {a.score}%
                  </span>
                </motion.div>
              ))}
            </div>
          )}
        </AnimatedCard>

        <AnimatedCard className="p-6">
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-purple-500" />
            Learning Path
          </h2>
          <div className="text-center py-8">
            <p className="text-gray-400 mb-3">Personalized recommendations</p>
            <Link
              to="/notes"
              className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-5 py-2 rounded-xl text-sm font-medium hover:shadow-lg transition-shadow duration-200"
            >
              Upload Notes
            </Link>
          </div>
        </AnimatedCard>
      </div>
    </AnimatedPage>
  );
}
