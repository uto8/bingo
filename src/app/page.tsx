"use client";

import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "@/lib/firebase";

type BingoData = {
  current: number | null;
  history: number[];
  updatedAt: number;
};

export default function ViewPage() {
  const [data, setData] = useState<BingoData | null>(null);
  const [isNew, setIsNew] = useState(false);
  const prevCurrentRef = useState<number | null>(null);

  useEffect(() => {
    const bingoRef = ref(db, "bingo");
    const unsubscribe = onValue(bingoRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setData(val);
        // 新しい数字が出たらアニメーション
        if (prevCurrentRef[0] !== val.current) {
          setIsNew(false);
          setTimeout(() => setIsNew(true), 50);
          prevCurrentRef[1](val.current);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const history = data?.history ?? [];
  const current = data?.current ?? null;

  return (
    <div
      className="min-h-screen flex flex-col items-center py-10 px-4"
      style={{ background: "#1a1a2e", color: "#fff", fontFamily: "Arial, sans-serif" }}
    >
      <h1
        className="text-4xl font-bold mb-2 tracking-widest"
        style={{ color: "#e94560", textShadow: "0 0 20px #e94560" }}
      >
        BINGO!
      </h1>
      <p className="text-sm mb-8" style={{ color: "#aaa" }}>リアルタイム表示</p>

      {/* 最新番号 */}
      <div
        className="rounded-full flex items-center justify-center font-bold mb-4"
        style={{
          width: 180,
          height: 180,
          background: "linear-gradient(135deg, #e94560, #533483)",
          boxShadow: "0 0 40px rgba(233,69,96,0.6)",
          fontSize: "5rem",
          color: "#fff",
          animation: isNew ? "pop 0.5s ease-out" : "none",
        }}
      >
        {current ?? "-"}
      </div>

      <p className="mb-2 text-lg font-bold" style={{ color: "#ffd700" }}>
        最新の番号
      </p>

      <p className="mb-8" style={{ color: "#aaa" }}>
        出た番号:{" "}
        <span style={{ color: "#e94560", fontWeight: "bold", fontSize: "1.2rem" }}>
          {history.length}
        </span>{" "}
        / 75
      </p>

      {/* 履歴 */}
      {history.length > 0 && (
        <div className="w-full max-w-md">
          <p className="text-center mb-3" style={{ color: "#aaa", letterSpacing: "2px", fontSize: "0.9rem" }}>
            出た番号一覧
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {history.map((num, idx) => (
              <div
                key={`${num}-${idx}`}
                className="rounded-full flex items-center justify-center font-bold"
                style={{
                  width: 44,
                  height: 44,
                  fontSize: "0.9rem",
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

      {history.length === 0 && (
        <p style={{ color: "#555", marginTop: 40 }}>まだ番号が出ていません</p>
      )}

      <style>{`
        @keyframes pop {
          0% { transform: scale(0.5); opacity: 0; }
          60% { transform: scale(1.2); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
