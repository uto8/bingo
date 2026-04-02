
"use client";

import { useState, useRef } from "react";
import { ref, set } from "firebase/database";
import { db } from "@/lib/firebase";

function PasswordGate({ onUnlock }: { onUnlock: () => void }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
      onUnlock();
    } else {
      setError(true);
      setInput("");
      setTimeout(() => setError(false), 1500);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ background: "#1a1a2e", color: "#fff", fontFamily: "Arial, sans-serif" }}
    >
      <h1
        className="text-5xl font-bold mb-2 tracking-widest"
        style={{ color: "#e94560", textShadow: "0 0 20px #e94560" }}
      >
        BINGO!
      </h1>
      <p className="mb-10 text-sm" style={{ color: "#aaa" }}>主催者ページ</p>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col items-center gap-4"
        style={{
          background: "#0f3460",
          padding: "40px 48px",
          borderRadius: 16,
          border: "1px solid #533483",
          boxShadow: "0 0 30px rgba(83,52,131,0.4)",
        }}
      >
        <p className="font-bold text-lg mb-2">パスワードを入力</p>
        <input
          type="password"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="パスワード"
          autoFocus
          className="rounded-lg px-4 py-3 text-center text-lg outline-none"
          style={{
            background: "#1a1a2e",
            border: error ? "2px solid #e94560" : "2px solid #533483",
            color: "#fff",
            width: 220,
            transition: "border 0.2s",
          }}
        />
        {error && (
          <p style={{ color: "#e94560", fontSize: "0.9rem" }}>パスワードが違います</p>
        )}
        <button
          type="submit"
          className="font-bold rounded-full"
          style={{
            padding: "12px 40px",
            fontSize: "1rem",
            background: "linear-gradient(135deg, #e94560, #533483)",
            color: "#fff",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 4px 20px rgba(233,69,96,0.4)",
          }}
        >
          入室する
        </button>
      </form>
    </div>
  );
}

export default function BingoRoulette() {
  const [unlocked, setUnlocked] = useState(false);
  const [remaining, setRemaining] = useState<number[]>(
    Array.from({ length: 75 }, (_, i) => i + 1)
  );
  const [history, setHistory] = useState<number[]>([]);
  const [currentNumber, setCurrentNumber] = useState<number | null>(null);
  const [displayNumber, setDisplayNumber] = useState<number | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [isNew, setIsNew] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  if (!unlocked) {
    return <PasswordGate onUnlock={() => setUnlocked(true)} />;
  }

  const saveToFirebase = async (newHistory: number[]) => {
    await set(ref(db, "bingo"), {
      current: newHistory[0],
      history: newHistory,
      updatedAt: Date.now(),
    });
  };

  const spin = () => {
    if (isSpinning || remaining.length === 0) return;

    setIsSpinning(true);
    setIsNew(false);

    let flashCount = 0;
    const totalFlash = 20;

    intervalRef.current = setInterval(() => {
      const randIdx = Math.floor(Math.random() * remaining.length);
      setDisplayNumber(remaining[randIdx]);
      flashCount++;

      if (flashCount >= totalFlash) {
        clearInterval(intervalRef.current!);

        const finalIdx = Math.floor(Math.random() * remaining.length);
        const finalNum = remaining[finalIdx];

        const newHistory = [finalNum, ...history];
        setRemaining((prev) => prev.filter((_, i) => i !== finalIdx));
        setHistory(newHistory);
        setCurrentNumber(finalNum);
        setDisplayNumber(finalNum);
        setIsNew(true);
        setIsSpinning(false);

        saveToFirebase(newHistory);
      }
    }, 80);
  };

  const reset = () => {
    const confirm = window.confirm("リセットしますか？");
    if (!confirm) return;
    if (isSpinning) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRemaining(Array.from({ length: 75 }, (_, i) => i + 1));
    setHistory([]);
    setCurrentNumber(null);
    setDisplayNumber(null);
    setIsNew(false);
    setIsSpinning(false);
    set(ref(db, "bingo"), { current: null, history: [], updatedAt: Date.now() });
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10 px-4"
      style={{ background: "#1a1a2e", color: "#fff", fontFamily: "Arial, sans-serif" }}
    >
      <h1
        className="text-5xl font-bold mb-2 tracking-widest"
        style={{ color: "#e94560", textShadow: "0 0 20px #e94560" }}
      >
        BINGO!
      </h1>

      <p className="mb-8 text-sm" style={{ color: "#aaa" }}>
        参加者は{" "}
        <span style={{ color: "#ffd700", fontWeight: "bold" }}>/view</span>{" "}
        ページから確認できます
      </p>

      {/* ルーレット */}
      <div className="relative mb-6" style={{ width: 260, height: 260 }}>
        <div
          className="absolute left-1/2 z-20"
          style={{
            top: -20,
            transform: "translateX(-50%)",
            width: 0,
            height: 0,
            borderLeft: "14px solid transparent",
            borderRight: "14px solid transparent",
            borderTop: "28px solid #ffd700",
            filter: "drop-shadow(0 0 6px #ffd700)",
          }}
        />
        <div
          className="rounded-full flex items-center justify-center"
          style={{
            width: 260,
            height: 260,
            background:
              "conic-gradient(#e94560 0deg,#e94560 60deg,#0f3460 60deg,#0f3460 120deg,#533483 120deg,#533483 180deg,#e94560 180deg,#e94560 240deg,#0f3460 240deg,#0f3460 300deg,#533483 300deg,#533483 360deg)",
            border: "4px solid #e94560",
            boxShadow: "0 0 30px rgba(233,69,96,0.5)",
            animation: isSpinning ? "spin 0.4s linear infinite" : "none",
          }}
        >
          <div
            className="rounded-full flex items-center justify-center font-bold"
            style={{
              width: 120,
              height: 120,
              background: "#1a1a2e",
              border: "3px solid #533483",
              fontSize: "2.2rem",
              color: "#fff",
            }}
          >
            {displayNumber ?? "?"}
          </div>
        </div>
      </div>

      {/* 大きい数字 */}
      <div
        className="font-bold flex items-center justify-center mb-2"
        style={{
          fontSize: "6rem",
          color: "#ffd700",
          textShadow: "0 0 30px rgba(255,215,0,0.8)",
          minHeight: 100,
          animation: isNew ? "pop 0.4s ease-out" : "none",
        }}
      >
        {currentNumber ?? "-"}
      </div>

      <p className="mb-6" style={{ color: "#aaa" }}>
        残り{" "}
        <span style={{ color: "#e94560", fontWeight: "bold", fontSize: "1.2rem" }}>
          {remaining.length}
        </span>{" "}
        / 75
      </p>

      <button
        onClick={spin}
        disabled={isSpinning || remaining.length === 0}
        className="font-bold rounded-full transition-all mb-3"
        style={{
          padding: "16px 48px",
          fontSize: "1.4rem",
          letterSpacing: "2px",
          background: "linear-gradient(135deg, #e94560, #533483)",
          color: "#fff",
          border: "none",
          cursor: isSpinning || remaining.length === 0 ? "not-allowed" : "pointer",
          opacity: isSpinning || remaining.length === 0 ? 0.5 : 1,
          boxShadow: "0 4px 20px rgba(233,69,96,0.5)",
        }}
      >
        {remaining.length === 0 ? "全番号終了" : "スタート"}
      </button>

      <button
        onClick={reset}
        disabled={isSpinning}
        className="rounded-full transition-all"
        style={{
          padding: "8px 24px",
          fontSize: "0.9rem",
          letterSpacing: "1px",
          background: "transparent",
          color: "#aaa",
          border: "2px solid #aaa",
          cursor: isSpinning ? "not-allowed" : "pointer",
        }}
      >
        リセット
      </button>

      {/* 履歴 */}
      {history.length > 0 && (
        <div className="w-full max-w-2xl mt-8">
          <p className="text-center mb-3" style={{ color: "#aaa", letterSpacing: "2px" }}>
            出た番号
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {history.map((num, idx) => (
              <div
                key={`${num}-${idx}`}
                className="rounded-full flex items-center justify-center font-bold"
                style={{
                  width: 42,
                  height: 42,
                  fontSize: "0.85rem",
                  background: idx === 0 ? "#e94560" : "#0f3460",
                  border: idx === 0 ? "2px solid #ffd700" : "2px solid #533483",
                  boxShadow: idx === 0 ? "0 0 12px rgba(233,69,96,0.7)" : "none",
                  color: "#fff",
                }}
              >
                {num}
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes pop {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.3); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
