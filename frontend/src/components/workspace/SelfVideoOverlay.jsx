import { useEffect, useRef } from "react";
import { useWebRTCContext } from "../../context/WebRTCContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { Mic, MicOff, VideoOff, User } from "lucide-react";

/**
 * Floating self-camera PiP pinned over the editor area.
 * Shows ONLY the local user's camera. Remote participants
 * remain in the Communication panel.
 */
export const SelfVideoOverlay = () => {
  const { user } = useAuth();
  const { inCall, localStream, isMicEnabled, isVideoEnabled } = useWebRTCContext();
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && localStream) {
      // Re-assign on every isVideoEnabled change so a freshly acquired
      // video track (camera toggled off -> on) is picked up immediately.
      videoRef.current.srcObject = localStream;
      videoRef.current.play().catch(() => { });
    }
  }, [localStream, inCall, isVideoEnabled]);

  if (!inCall || !localStream) return null;

  return (
    <div className="self-video-pip" title="You (self view)">
      {isVideoEnabled ? (
        <video ref={videoRef} autoPlay playsInline muted />
      ) : (
        <div className="pip-cam-off">
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: "50%",
              background: "var(--c-surface-3)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--c-text-3)",
            }}
          >
            <User size={26} />
          </div>
          <span style={{ fontSize: 11, fontFamily: "'JetBrains Mono', monospace" }}>
            Camera off
          </span>
        </div>
      )}

      <div className="pip-overlay">
        <span className="pip-name">
          {isMicEnabled ? (
            <Mic size={11} color="var(--c-emerald)" />
          ) : (
            <MicOff size={11} color="var(--c-rose)" />
          )}
          {user?.name || "You"}
          <span style={{ fontWeight: 400, opacity: 0.7 }}>(You)</span>
        </span>
        {!isVideoEnabled && <VideoOff size={12} color="var(--c-rose)" />}
      </div>
    </div>
  );
};
