import React, { useState, useCallback, useRef } from "react";
import StatNotificationContext from "./StatNotificationContext";

const StatNotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const queueRef = useRef([]);
  const timersRef = useRef([]);
  // Flag garantissant qu'une seule notif est affichée à la fois. Évite les
  // dépendances cycliques (notifications.length) dans les useCallback.
  const isProcessingRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }, []);

  const showNextNotification = useCallback(() => {
    if (isProcessingRef.current) return;
    if (queueRef.current.length === 0) return;

    isProcessingRef.current = true;
    const nextNotif = queueRef.current.shift();
    setNotifications([nextNotif]);

    const fadeTimer = setTimeout(() => {
      setNotifications((prev) =>
        prev.map((notif) =>
          notif.id === nextNotif.id ? { ...notif, leaving: true } : notif
        )
      );
      const clearTimer = setTimeout(() => {
        setNotifications([]);
        isProcessingRef.current = false;
        showNextNotification();
      }, 400);
      timersRef.current.push(clearTimer);
    }, 1000);
    timersRef.current.push(fadeTimer);
  }, []);

  // Ajoute une notif
  const addNotification = useCallback(
    (notif) => {
      queueRef.current.push({
        ...notif,
        id: Date.now() + Math.random(),
        leaving: false,
      });
      showNextNotification();
    },
    [showNextNotification]
  );

  // Ajoute plusieurs notifs d'un coup
  const addNotifications = useCallback(
    (notifs) => {
      if (!Array.isArray(notifs)) return;
      notifs.forEach((notif) =>
        queueRef.current.push({
          ...notif,
          id: Date.now() + Math.random(),
          leaving: false,
        })
      );
      showNextNotification();
    },
    [showNextNotification]
  );

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  React.useEffect(() => {
    // Relance la file si elle était en attente (ex. remontage StrictMode)
    showNextNotification();
    return () => {
      clearTimers();
      isProcessingRef.current = false;
    };
  }, [clearTimers, showNextNotification]);

  return (
    <StatNotificationContext.Provider
      value={{
        notifications,
        addNotification,
        addNotifications, // expose la nouvelle méthode
        removeNotification,
      }}
    >
      {children}
    </StatNotificationContext.Provider>
  );
};

export default StatNotificationProvider;
