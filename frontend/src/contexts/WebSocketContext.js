import { createContext, useContext } from 'react';

const WebSocketContext = createContext();

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) throw new Error('useWebSocket must be used within a WebSocketProvider');
  return context;
};

const noop = () => {};
const noopUnsub = () => () => {};

export const WebSocketProvider = ({ children }) => {
  const value = {
    socket: null,
    isConnected: false,
    connectionError: null,
    emit: noop,
    on: noopUnsub,
    joinRoom: noop,
    leaveRoom: noop,
  };

  return (
    <WebSocketContext.Provider value={value}>
      {children}
    </WebSocketContext.Provider>
  );
};
