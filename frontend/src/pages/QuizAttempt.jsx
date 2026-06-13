import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { quiz as quizApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import AnimatedCard from "../components/AnimatedCard";
import { motion, AnimatePresence } from "framer-motion";

export default function QuizAttempt() {
  const { id } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [startTime] = useState(Date.now());
  const [currentQ, setCurrentQ] = useState(0);

  useEffect(() => {
    quizApi.get(id).then((res) => setQuiz(res.data));
  }, [id]);

  if (!quiz) {
    return (
      <AnimatedPage>
        <div className="text-center py-16 text-gray-400">Loading quiz...</div>
      </AnimatedPage>
    );
  }

  const handleSubmit = async () => {
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    try {
      const res = await quizApi.submit(id, { answers, timeTaken });
      setResult(res.data);
    } catch (err) {
      alert("Submission failed");
    }
  };

  if (result) {
    return (
      <AnimatedPage>
        <Link to="/quiz" className="inline-flex items-center gap-1 text-blue-600 text-sm mb-4 hover:gap-2 transition-all">
          ← Back to Quizzes
        </Link>
        <AnimatedCard className="p-8 text-center overflow-hidden relative">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15 }}
            className="text-6xl mb-4"
          >
            {result.score >= 80 ? "🎉" : result.score >= 60 ? "👍" : "💪"}
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-bold mb-2"
          >
            {quiz.title}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-gray-500 mb-6"
          >
            Quiz Results
          </motion.p>

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: "spring" }}
            className="inline-flex items-center justify-center w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white text-4xl font-bold mb-6 shadow-lg"
          >
            {result.score}%
          </motion.div>

          <div className="flex justify-center gap-6 text-sm">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center"
            >
              <p className="text-2xl font-bold text-green-600">{result.correct}</p>
              <p className="text-gray-500">Correct</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.55 }}
              className="text-center"
            >
              <p className="text-2xl font-bold text-red-600">{result.wrong}</p>
              <p className="text-gray-500">Wrong</p>
            </motion.div>
            {result.timeTaken && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="text-center"
              >
                <p className="text-2xl font-bold text-gray-700">
                  {Math.floor(result.timeTaken / 60)}:{(result.timeTaken % 60).toString().padStart(2, "0")}
                </p>
                <p className="text-gray-500">Time</p>
              </motion.div>
            )}
          </div>
        </AnimatedCard>
      </AnimatedPage>
    );
  }

  const question = quiz.questions[currentQ];
  const options = question ? JSON.parse(question.options) : [];
  const progress = ((currentQ + 1) / quiz.questions.length) * 100;

  return (
    <AnimatedPage>
      <Link to="/quiz" className="inline-flex items-center gap-1 text-blue-600 text-sm mb-4 hover:gap-2 transition-all">
        ← Back to Quizzes
      </Link>
      <h1 className="text-2xl font-bold mb-2">{quiz.title}</h1>

      <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
          transition={{ duration: 0.3 }}
        />
      </div>
      <p className="text-sm text-gray-400 mb-6">
        Question {currentQ + 1} of {quiz.questions.length}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.25 }}
        >
          <AnimatedCard className="p-6 mb-6">
            <p className="font-medium text-lg mb-4">{question.question}</p>
            <div className="space-y-2">
              {options.map((opt, idx) => {
                const labels = ["A", "B", "C", "D"];
                return (
                  <motion.label
                    key={opt}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-all duration-200 ${
                      answers[question.id] === opt
                        ? "border-blue-500 bg-blue-50 shadow-sm"
                        : "border-gray-200 hover:border-blue-300 hover:bg-gray-50"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                        answers[question.id] === opt
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {labels[idx]}
                    </span>
                    <input
                      type="radio"
                      name={`q-${question.id}`}
                      value={opt}
                      checked={answers[question.id] === opt}
                      onChange={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: opt,
                        }))
                      }
                      className="hidden"
                    />
                    <span className="text-gray-700">{opt}</span>
                  </motion.label>
                );
              })}
            </div>
          </AnimatedCard>
        </motion.div>
      </AnimatePresence>

      <div className="flex justify-between">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setCurrentQ((p) => Math.max(0, p - 1))}
          disabled={currentQ === 0}
          className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm disabled:opacity-50 hover:bg-gray-50 transition-colors"
        >
          Previous
        </motion.button>

        {currentQ < quiz.questions.length - 1 ? (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setCurrentQ((p) => p + 1)}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all"
          >
            Next
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSubmit}
            disabled={Object.keys(answers).length !== quiz.questions.length}
            className="px-6 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50"
          >
            Submit Quiz
          </motion.button>
        )}
      </div>
    </AnimatedPage>
  );
}
