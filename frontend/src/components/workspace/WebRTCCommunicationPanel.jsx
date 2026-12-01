import { useEffect, useRef } from "react";
import { useWebRTCContext } from "../../context/WebRTCContext.jsx";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  X,
  AlertTriangle,
  Users,
  PhoneCall,
  MonitorPlay,
} from "lucide-react";

/**
 * Communication side panel — shows REMOTE participants only.
 * - Local (self) camera is pinned on the main screen (SelfVideoOverlay)
 * - Call controls (join / mic / camera / leave) live in the topbar (TopCallControls)
 */
export const WebRTCCommunicationPanel = ({ onClose }) => {
  const {
    inCall,
    isConnecting,
    remoteStreams,
    mediaError,
    joinCall,
  } = useWebRTCContext();

  return (
    <div className="side-panel" style={{ width: 340 }}>
      {/* Header */}
      <div className="side-panel-header">
        <div className="flex items-center gap-2">
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              background: "linear-gradient(135deg, #4f7df9, #3b82f6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              boxShadow: "0 2px 8px rgba(79,125,249,0.3)",
            }}
          >
            <VideoIcon size={14} />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: "var(--c-text)" }}>
              Participants
            </div>
            <div style={{ fontSize: 9, color: "var(--c-text-3)", fontFamily: "'JetBrains Mono', monospace" }}>
              {inCall
                ? `${remoteStreams.length} connected via WebRTC mesh`
                : "WebRTC Audio & Video"}
            </div>
          </div>
        </div>
        <button onClick={onClose} className="btn-ghost" style={{ padding: 4 }}>
          <X size={14} />
        </button>
      </div>

      <div className="side-panel-body space-y-3">
        {/* Media permission error */}
        {mediaError && (
          <div
            style={{
              padding: 10,
              borderRadius: "var(--radius-sm)",
              background: "rgba(229,72,77,0.1)",
              border: "1px solid rgba(229,72,77,0.3)",
              display: "flex",
              alignItems: "flex-start",
              gap: 8,
              fontSize: 11,
              color: "#f2a6a9",
              lineHeight: 1.5,
            }}
          >
            <AlertTriangle size={14} color="var(--c-rose)" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Media Permission Notice:</strong> {mediaError}
              <div style={{ marginTop: 4, color: "var(--c-text-3)", fontSize: 10 }}>
                Code editing and execution remain fully functional.
              </div>
            </div>
          </div>
        )}

        {/* Not in a call */}
        {!inCall ? (
          <div
            style={{
              padding: 24,
              textAlign: "center",
              background: "var(--c-surface-2)",
              borderRadius: "var(--radius)",
              border: "1px solid var(--c-border)",
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: "50%",
                background: "var(--c-cyan-dim)",
                color: "var(--c-cyan)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 12px",
              }}
            >
              <PhoneCall size={22} />
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--c-text)", marginBottom: 4 }}>
              Voice & Video Room
            </div>
            <p style={{ fontSize: 11, color: "var(--c-text-2)", marginBottom: 16, lineHeight: 1.5 }}>
              Start a call from the <strong>Start Call</strong> button in the top bar. Your camera
              appears on the main screen; other participants show up here.
            </p>
            <button
              onClick={joinCall}
              disabled={isConnecting}
              className="btn btn-primary w-full"
              style={{ justifyContent: "center" }}
            >
              {isConnecting ? "Connecting..." : <><PhoneCall size={14} /> Join Call</>}
            </button>
          </div>
        ) : (
          <>
            {/* Self-view note */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "8px 10px",
                borderRadius: "var(--radius-sm)",
                background: "rgba(79,125,249,0.06)",
                border: "1px dashed rgba(79,125,249,0.25)",
                fontSize: 10.5,
                color: "var(--c-text-2)",
                lineHeight: 1.5,
              }}
            >
              <MonitorPlay size={14} color="var(--c-cyan)" style={{ flexShrink: 0 }} />
              Your camera is pinned on the main editing screen. Mic, camera, and leave controls
              are in the top bar.
            </div>

            {/* Remote participant tiles */}
            {remoteStreams.length === 0 ? (
              <div
                style={{
                  padding: 20,
                  textAlign: "center",
                  color: "var(--c-text-3)",
                  fontSize: 11,
                  background: "var(--c-surface-2)",
                  borderRadius: "var(--radius-sm)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <Users size={20} color="var(--c-text-3)" />
                Waiting for other participants to join the call...
              </div>
            ) : (
              remoteStreams.map((peer) => (
                <RemoteVideoTile key={peer.socketId} peer={peer} />
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

// Subcomponent for a remote peer's video tile
const RemoteVideoTile = ({ peer }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && peer.stream) {
      videoRef.current.srcObject = peer.stream;
    }
  }, [peer.stream]);

  return (
    <div
      style={{
        borderRadius: "var(--radius)",
        overflow: "hidden",
        background: "#0a0d16",
        border: "1px solid var(--c-border)",
        position: "relative",
        aspectRatio: "4 / 3",
      }}
    >
      {peer.videoEnabled && peer.stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--c-text-3)",
            gap: 6,
          }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "var(--c-surface-2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--c-purple)",
            }}
          >
            <Users size={22} />
          </div>
          <span style={{ fontSize: 11 }}>Camera Off</span>
        </div>
      )}

      {/* Peer Overlay */}
      <div
        style={{
          position: "absolute",
          bottom: 8,
          left: 8,
          right: 8,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "4px 8px",
          borderRadius: 6,
          background: "rgba(0,0,0,0.65)",
          backdropFilter: "blur(4px)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <span className="dot dot-green" style={{ width: 6, height: 6 }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: "#fff" }}>{peer.userName}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {peer.audioEnabled ? (
            <Mic size={11} color="var(--c-emerald)" />
          ) : (
            <MicOff size={11} color="var(--c-rose)" />
          )}
          {peer.videoEnabled ? (
            <VideoIcon size={11} color="var(--c-cyan)" />
          ) : (
            <VideoOff size={11} color="var(--c-rose)" />
          )}
        </div>
      </div>
    </div>
  );
};
