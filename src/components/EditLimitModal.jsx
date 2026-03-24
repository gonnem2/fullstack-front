import React, { useState } from "react";
import Modal from "./Modal";

export default function EditLimitModal({ isOpen, onClose, onSave, currentLimit }) {
  const [newLimit, setNewLimit] = useState(currentLimit);

  const handleSave = async () => {
    try {
      await fetch("/api/limit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ limit: newLimit }),
      });
      onSave(newLimit);
      onClose();
    } catch (err) {
      console.error("Ошибка при изменении лимита:", err);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <h2 className="text-lg font-semibold mb-4 text-gray-800">Изменить лимит</h2>
      <input
        type="number"
        className="w-full border rounded-lg px-3 py-2 mb-4 focus:ring focus:ring-purple-200"
        value={newLimit}
        onChange={(e) => setNewLimit(e.target.value)}
      />
      <button
        onClick={handleSave}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2 rounded-lg"
      >
        Сохранить
      </button>
    </Modal>
  );
}
