import React, { useState } from 'react';
import Card from '../components/Card';
import EditIncomeModal from '../components/EditIncomeModal';

export default function Income() {
  const [rows, setRows] = useState([
    {
      id: 1,
      date: '2025-11-02',
      time: '09:30',
      type: 'Зарплата 💼',
      amount: 15650,
      comment: 'Основной доход за месяц',
    },
    {
      id: 2,
      date: '2025-11-01',
      time: '18:20',
      type: 'Фриланс 💻',
      amount: 5000,
      comment: 'Проект для клиента',
    },
  ]);

  const [activePeriod, setActivePeriod] = useState('Сегодня');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);

  // === Открыть модальное окно ===
  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setModalOpen(true);
  };

  // === Обновить доход ===
  const handleUpdate = (updated) => {
    setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  // === Удалить доход ===
  const handleDelete = (id) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  // === Фильтрация по периоду ===
  const getFilteredRows = () => {
    const now = new Date();
    if (activePeriod === 'Сегодня') {
      return rows.filter(
        (r) => new Date(r.date).toDateString() === now.toDateString()
      );
    }
    if (activePeriod === 'Неделя') {
      const weekAgo = new Date(now);
      weekAgo.setDate(now.getDate() - 7);
      return rows.filter((r) => new Date(r.date) >= weekAgo);
    }
    if (activePeriod === 'Месяц') {
      const monthAgo = new Date(now);
      monthAgo.setMonth(now.getMonth() - 1);
      return rows.filter((r) => new Date(r.date) >= monthAgo);
    }
    if (activePeriod === 'Год') {
      const yearAgo = new Date(now);
      yearAgo.setFullYear(now.getFullYear() - 1);
      return rows.filter((r) => new Date(r.date) >= yearAgo);
    }
    return rows;
  };

  const filteredRows = getFilteredRows();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-6 text-center">Доходы</h2>

      {/* === Переключатель периода === */}
      <div className="flex justify-center gap-3 mb-6 bg-gray-100 p-2 rounded-full shadow-inner">
        {['Сегодня', 'Неделя', 'Месяц', 'Год'].map((label) => (
          <button
            key={label}
            onClick={() => setActivePeriod(label)}
            className={`px-4 py-1 rounded-full text-sm font-semibold transition ${
              activePeriod === label
                ? 'bg-white text-gray-900 shadow'
                : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* === Список доходов === */}
      <Card>
        <div className="space-y-3">
          {filteredRows.length === 0 ? (
            <p className="text-center text-gray-500 py-4">
              Нет доходов за этот период
            </p>
          ) : (
            filteredRows.map((r) => (
              <div
                key={r.id}
                onClick={() => handleOpenModal(r)}
                className="flex justify-between items-center p-3 bg-green-50 rounded-xl hover:bg-green-100 cursor-pointer transition"
              >
                <div className="text-sm text-gray-600">{r.time}</div>
                <div className="flex-1 px-4">
                  <div className="font-medium text-gray-800">{r.type}</div>
                  <div className="text-xs text-gray-500">{r.comment}</div>
                </div>
                <div className="font-semibold text-gray-800">
                  {r.amount.toFixed(2)} ₽
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* === Модальное окно с подробностями === */}
      {isModalOpen && (
        <EditIncomeModal
          isOpen={isModalOpen}
          onClose={() => setModalOpen(false)}
          item={selectedItem}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
