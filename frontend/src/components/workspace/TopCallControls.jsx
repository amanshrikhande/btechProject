import { useWebRTCContext } from "../../context/WebRTCContext.jsx";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Phone,
  PhoneOff,
  Loader2,
} from "lucide-react";

/**
 * Always-visible call controls for the workspace topbar.
 * - Not in a call: single "Start Call" primary button
 * - In a call: live indicator + mic toggle + camera toggle + hang up
 */
export const TopCallControls = () => {
  const {
    inCall,
    isConnecting,
    isMicEnabled,
    isVideoEnabled,
    joinCall,
    leaveCall,
    toggleMic,
    toggleVideo,
  } = useWebRTCContext();

  if (!inCall) {
    return (
      <button
        onClick={joinCall}
        disabled={isConnecting}
        className="start-call-btn"
        title="Start voice / video call"
      >
        {isConnecting ? (
          <>
            <Loader2 size={13} className="animate-spin" />
            Connecting...
          </>
        ) : (
          <>
            <Phone size={13} />
            Start Call
          </>
        )}
      </button>
    );
  }

  return (
    <div className={`call-controls${isMicEnabled ? " live" : ""}`} title="Live call controls">
      <span
        className="call-live-dot"
        title="Call in progress"
        style={{ margin: "0 6px 0 8px", flexShrink: 0 }}
      />

      <button
        onClick={toggleMic}
        className={`call-ctrl-btn${isMicEnabled ? "" : " off"}`}
        title={isMicEnabled ? "Mute microphone" : "Unmute microphone"}
      >
        {isMicEnabled ? <Mic size={15} /> : <MicOff size={15} />}
      </button>

      <button
        onClick={toggleVideo}
        className={`call-ctrl-btn${isVideoEnabled ? "" : " off"}`}
        title={isVideoEnabled ? "Turn camera off" : "Turn camera on"}
      >
        {isVideoEnabled ? <VideoIcon size={15} /> : <VideoOff size={15} />}
      </button>

      <button onClick={leaveCall} className="call-ctrl-btn hangup" title="Leave call" style={{ marginLeft: 3 }}>
        <PhoneOff size={14} />
      </button>
    </div>
  );
};
