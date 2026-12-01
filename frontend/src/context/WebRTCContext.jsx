import { createContext, useContext } from "react";
import { useWebRTC } from "../hooks/useWebRTC.js";

const WebRTCContext = createContext(null);

export const WebRTCProvider = ({ children }) => {
  const webrtc = useWebRTC();
  return <WebRTCContext.Provider value={webrtc}>{children}</WebRTCContext.Provider>;
};

export const useWebRTCContext = () => {
  const ctx = useContext(WebRTCContext);
  if (!ctx) {
    throw new Error("useWebRTCContext must be used within a WebRTCProvider");
  }
  return ctx;
};
