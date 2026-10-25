import React, { useState, useEffect } from 'react';

let globalShowToast = null;

export const triggerToast = (title, message, icon = '✨') => {
  if (globalShowToast) {
    globalShowToast({ title, message, icon });
  }
};

export const Toast = () => {
  const [toastData, setToastData] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    globalShowToast = (data) => {
      setToastData(data);
      setVisible(true);

      setTimeout(() => {
        setVisible(false);
      }, 3500);
    };

    return () => {
      globalShowToast = null;
    };
  }, []);

  if (!toastData) return null;

  return (
    <div className={`aether-toast ${visible ? 'show' : ''}`} id="toast">
      <span className="toast-icon">{toastData.icon}</span>
      <div>
        <h4 className="toast-title">{toastData.title}</h4>
        <p className="toast-desc">{toastData.message}</p>
      </div>
    </div>
  );
};

export default Toast;
