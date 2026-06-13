import { useState, useEffect } from "react";
import { quiz as quizApi, notes as notesApi } from "../services/api";
import AnimatedPage from "../components/AnimatedPage";
import AnimatedCard from "../components/AnimatedCard";
import { motion } from "framer-motion";

function FlashCard({ card, flipped, onFlip }) {
  return (
    <motion.div
      className="relative w-full min-h-[250px] cursor-pointer perspective-[1000px]"
      onClick={onFlip}
      whileHover={{ scale: 1.02 }}
    >
      <motion.div
        className="relative w-full h-full min-h-[250px] preserve-3d transition-transform duration-500"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.5, ease: "easeInOut" }}
        style={{ transformStyle: "preserve-3d" }}
      >
        <div
          className="absolute inset-0 bg-white rounded-2xl shadow-sm border p-8 flex items-center justify-center backface-hidden"
          style={{ backfaceVisibility: "hidden" }}
        >
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-3">Front</p>
            <p className="text-xl font-medium text-gray-900">{card.front}</p>
          </div>
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl shadow-sm border p-8 flex items-center justify-center"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <div className="text-center">
            <p className="text-sm text-gray-400 mb-3">Back</p>
            <p className="text-xl font-medium text-gray-900">{card.back}</p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Flashcards() {
  const [notesList, setNotesList] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState("");
  const [topic, setTopic] = useState("");
  const [count, setCount] = useState(10);
  const [cards, setCards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    notesApi.getAll().then((res) => setNotesList(res.data));
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await quizApi.flashcards({
        noteId: selectedNoteId || undefined,
        topic: topic || undefined,
        count,
      });
      setCards(res.data);
      setCurrent(0);
      setFlipped(false);
    } catch (err) {
      alert("Generation failed");
    }
    setLoading(false);
  };

  if (cards.length > 0) {
    const card = cards[current];
    return (
      <AnimatedPage>
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold mb-6 text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
        >
          Flashcards
        </motion.h1>

        <div className="max-w-lg mx-auto">
          <div className="mb-4">
            <FlashCard card={card} flipped={flipped} onFlip={() => setFlipped(!flipped)} />
          </div>

          <p className="text-center text-sm text-gray-400 mb-4">
            {current + 1} / {cards.length} · Click to flip
          </p>

          <div className="flex justify-center gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setCurrent((p) => Math.max(0, p - 1)); setFlipped(false); }}
              disabled={current === 0}
              className="px-5 py-2.5 border border-gray-200 rounded-xl text-sm disabled:opacity-50 hover:bg-gray-50 transition-colors"
            >
              ← Previous
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { setCurrent((p) => Math.min(cards.length - 1, p + 1)); setFlipped(false); }}
              disabled={current === cards.length - 1}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50"
            >
              Next →
            </motion.button>
          </div>

          <button
            onClick={() => setCards([])}
            className="mt-6 w-full text-center text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Generate New Set
          </button>
        </div>
      </AnimatedPage>
    );
  }

  return (
    <AnimatedPage>
      <motion.h1
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
      >
        Flashcards
      </motion.h1>

      <div className="max-w-lg mx-auto">
        <AnimatedCard className="p-6 space-y-3">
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
            <label className="text-sm text-gray-600 font-medium">Cards:</label>
            <input
              type="number"
              min={1}
              max={50}
              className="w-20 px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all text-center"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
          </div>
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-2.5 rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
                  ⏳
                </motion.span>
                Generating...
              </span>
            ) : (
              "Generate Flashcards"
            )}
          </motion.button>
        </AnimatedCard>
      </div>
    </AnimatedPage>
  );
}
