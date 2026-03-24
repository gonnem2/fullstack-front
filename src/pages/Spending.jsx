import React, { useState } from 'react';
import Card from '../components/Card';
import EditItemModal from '../components/EditItemModal';

export default function Spending() {
  const [rows, setRows] = useState([
    {
      id: 1,
      date: '2025-11-02',
      time: '12:55',
      type: 'Продукты 🍎',
      cost: 413.21,
      comment: 'Купили кофе',
    },
    {
      id: 2,
      date: '2025-11-02',
      time: '15:30',
      type: 'Транспорт ⛽',
      cost: 875.12,
      comment: 'Заправка',
    },
    {
      id: 3,
      date: '2025-11-01',
      time: '18:45',
      type: 'Покупки 🛍️',
      cost: 413.21,
      comment: 'Одежда и аксессуары',
    },
  ]);

  const [activePeriod, setActivePeriod] = useState('Сегодня');
  const [selectedItem, setSelectedItem] = useState(null);
  const [isModalOpen, setModalOpen] = useState(false);

  // === Открыть модалку ===
  const handleOpenModal = (item) => {
    setSelectedItem(item);
    setModalOpen(true);
  };

  // === Сохранение изменений ===
  const handleUpdate = (updated) => {
    setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
  };

  // === Удаление траты ===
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
      <h2 className="text-2xl font-semibold mb-6 text-center">Траты</h2>

      {/* === Переключение периода === */}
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

      {/* === Список трат === */}
      <Card>
        <div className="space-y-3">
          {filteredRows.length === 0 ? (
            <p className="text-center text-gray-500 py-4">Нет трат за этот период</p>
          ) : (
            filteredRows.map((r) => (
              <div
                key={r.id}
                onClick={() => handleOpenModal(r)}
                className="flex justify-between items-center p-3 bg-gray-50 rounded-xl hover:bg-purple-50 cursor-pointer transition"
              >
                <div className="text-sm text-gray-600">{r.time}</div>
                <div className="flex-1 px-4">
                  <div className="font-medium text-gray-800">{r.type}</div>
                  <div className="text-xs text-gray-500">{r.comment}</div>
                </div>
                <div className="font-semibold text-gray-800">{r.cost.toFixed(2)} ₽</div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* === Модалка с подробностями === */}
      {isModalOpen && (
        <EditItemModal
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
