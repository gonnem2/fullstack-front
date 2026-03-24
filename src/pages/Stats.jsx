import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Link } from "react-router-dom";

export default function Stats() {
  const [period, setPeriod] = useState("today");
  const [categories, setCategories] = useState([]);
  const [dynamic, setDynamic] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const PERIOD_MAP = {
    "Сегодня": "today",
    "Неделя": "week",
    "Месяц": "month",
    "Год": "year",
  };

  const COLORS = ["#7b61ff", "#61a0ff", "#61ffc7", "#ffb661", "#ff6161", "#9c61ff"];

  async function loadStats() {
    try {
      setLoading(true);

      const [catRes, dynRes] = await Promise.all([
        fetch(`http://localhost:8000/api/v1/stats/expenses?period=${period}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
        }).then((r) => r.json()),

        fetch(`http://localhost:8000/api/v1/stats/dynamic?period=${period}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("access_token")}` },
        }).then((r) => r.json()),
      ]);

      setCategories(catRes.categories || []);
      setTotal(catRes.total || 0);
      setDynamic(dynRes || []);
    } catch (e) {
      console.error("Ошибка загрузки статистики", e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, [period]);

  return (
    <div className="max-w-6xl mx-auto py-8">
      <header className="bg-white shadow mb-8">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link to="/dashboard" className="text-xl font-bold text-[#7b61ff] hover:opacity-80 transition">
            FinanceTrack
          </Link>
          <h2 className="text-xl font-semibold text-gray-700">Статистика</h2>
        </div>
      </header>

      {/* === Переключатель периодов === */}
      <div className="flex justify-center gap-3 mb-8">
        {Object.keys(PERIOD_MAP).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(PERIOD_MAP[p])}
            className={`px-4 py-1 rounded-full text-sm font-medium transition ${
              PERIOD_MAP[p] === period
                ? "bg-[#7b61ff] text-white shadow-md"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {p}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-gray-500">Загрузка...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* === Круговая диаграмма === */}
          <div className="bg-white shadow-lg rounded-2xl p-4 flex flex-col items-center">
            <h3 className="text-lg font-semibold mb-2 text-gray-700">
              Расходы за период — {total} ₽
            </h3>

            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={categories}
                  cx="50%"
                  cy="50%"
                  outerRadius={110}
                  dataKey="amount"
                  label={(e) => `${e.title}: ${((e.amount / total) * 100 || 0).toFixed(0)}%`}
                >
                  {categories.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => `${v} ₽`} />
              </PieChart>
            </ResponsiveContainer>

            {/* Легенда */}
            <div className="mt-4 space-y-2 w-full">
              {categories.map((c, i) => (
                <div key={i} className="flex items-center gap-2 text-sm">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ background: COLORS[i % COLORS.length] }}
                  />
                  <span className="font-medium">{c.title}</span>
                  <span className="text-gray-600">{c.amount} ₽</span>
                </div>
              ))}
            </div>
          </div>

          {/* === Линейный график === */}
          <div className="bg-white shadow-lg rounded-2xl p-4">
            <h3 className="text-lg font-semibold mb-4 text-gray-700">
              Динамика расходов
            </h3>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={dynamic}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={(d) => d.slice(5, 10)} />
                <YAxis />
                <Tooltip formatter={(v) => `${v} ₽`} labelFormatter={(v) => `Дата: ${v}`} />
                <Line
                  type="monotone"
                  dataKey="amount"
                  stroke="#7b61ff"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
