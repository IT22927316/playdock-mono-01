import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  PauseIcon,
  PlayIcon,
  PlaylistIcon,
  VolumeHighIcon,
  VolumeMute02Icon,
} from "@hugeicons/core-free-icons";
import "./App.css";

type Mode = "light" | "dark" | "forest";

type Track = {
  title: string;
  src: string;
};

const tracks: Track[] = [
  { title: "Opening Cut", src: "/videos/sample1.mp4" },
  { title: "Lowdown Reel", src: "/videos/sample2.mp4" },
  { title: "Signal Drift", src: "/videos/sample3.mp4" },
  { title: "Motion Loop", src: "/videos/sample4.mp4" },
  { title: "Final Frame", src: "/videos/sample5.mp4" },
];

function App() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [preloaderLeaving, setPreloaderLeaving] = useState(false);
  const [bootProgress, setBootProgress] = useState(0);

  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(70);
  const [isMuted, setIsMuted] = useState(false);

  const [mode, setMode] = useState<Mode>("light");
  const [queueOpen, setQueueOpen] = useState(false);
  const [noiseOn, setNoiseOn] = useState(false);

  const [autoCycle, setAutoCycle] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [dimOn, setDimOn] = useState(false);
  const [boostOn, setBoostOn] = useState(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);

  const currentTrack = tracks[currentTrackIndex];
  const nextTrack = tracks[(currentTrackIndex + 1) % tracks.length];

  useEffect(() => {
    const progressTimer = window.setInterval(() => {
      setBootProgress((current) => {
        if (current >= 100) return 100;
        return Math.min(current + Math.ceil(Math.random() * 5), 100);
      });
    }, 85);

    const startExit = window.setTimeout(() => {
      setBootProgress(100);
      setPreloaderLeaving(true);
    }, 2450);

    const removeLoader = window.setTimeout(() => {
      setIsLoading(false);
    }, 3250);

    return () => {
      window.clearInterval(progressTimer);
      window.clearTimeout(startExit);
      window.clearTimeout(removeLoader);
    };
  }, []);

  const clamp = (value: number, min: number, max: number) => {
    return Math.min(Math.max(value, min), max);
  };

  const formatBootNumber = (value: number) => {
    return String(value).padStart(3, "0");
  };

  const formatTime = (time: number) => {
    if (!time || Number.isNaN(time)) return "00:00";

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume / 100;
    video.muted = isMuted;
    video.playbackRate = speed;
  }, [volume, isMuted, speed, currentTrackIndex]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.load();

    if (isPlaying) {
      const playWhenReady = () => {
        video.play().catch(() => {
          setIsPlaying(false);
        });
      };

      video.addEventListener("loadeddata", playWhenReady, { once: true });

      return () => {
        video.removeEventListener("loadeddata", playWhenReady);
      };
    }
  }, [currentTrackIndex]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      try {
        await video.play();
        setHasStarted(true);
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    setDuration(video.duration || 0);
    video.volume = volume / 100;
    video.muted = isMuted;
    video.playbackRate = speed;
  };

  const updateProgress = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    setCurrentTime(video.currentTime);
    setDuration(video.duration);
    setProgress((video.currentTime / video.duration) * 100);
  };

  const seekVideo = (value: number) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    const safeValue = clamp(value, 0, 100);
    video.currentTime = (safeValue / 100) * video.duration;
    setProgress(safeValue);
  };

  const skipVideo = (seconds: number) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    video.currentTime = clamp(video.currentTime + seconds, 0, video.duration);
  };

  const goToNextTrack = () => {
    setCurrentTrackIndex((current) => (current + 1) % tracks.length);
    setCurrentTime(0);
    setProgress(0);
  };

  const changeVolume = (value: number) => {
    const video = videoRef.current;
    if (!video) return;

    const safeValue = clamp(Math.round(value), 0, 100);

    setVolume(safeValue);
    video.volume = safeValue / 100;

    if (safeValue > 0) {
      video.muted = false;
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const getNextMode = (current: Mode): Mode => {
    if (current === "light") return "dark";
    if (current === "dark") return "forest";
    return "light";
  };

  const cycleMode = () => {
    setMode((current) => getNextMode(current));
  };

  const toggleQueue = () => {
    setQueueOpen((current) => !current);
  };

  const toggleAutoCycle = () => {
    setAutoCycle((current) => !current);
  };

  const cycleSpeed = () => {
    const speeds = [0.75, 1, 1.25, 1.5, 2];
    const currentIndex = speeds.indexOf(speed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];

    setSpeed(nextSpeed);
  };

  const toggleFullscreen = async () => {
    const screen = screenRef.current;
    if (!screen) return;

    if (!document.fullscreenElement) {
      await screen.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  const handleVideoEnded = () => {
    if (!autoCycle) {
      setIsPlaying(false);
      return;
    }

    goToNextTrack();
  };

  const handleSelectTrack = (index: number) => {
    setCurrentTrackIndex(index);
    setCurrentTime(0);
    setProgress(0);
  };

  const handleKnobDrag = (
    event: ReactPointerEvent<HTMLButtonElement>,
    type: "volume" | "scrub"
  ) => {
    event.preventDefault();

    const startX = event.clientX;
    const startValue = type === "volume" ? volume : progress;

    const handleMove = (moveEvent: PointerEvent) => {
      const delta = moveEvent.clientX - startX;
      const nextValue = clamp(startValue + delta * 0.55, 0, 100);

      if (type === "volume") {
        changeVolume(nextValue);
      } else {
        seekVideo(nextValue);
      }
    };

    const handleUp = () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  return (
    <main className={`page mode-${mode}`}>
      {isLoading && (
        <div className={`preloader ${preloaderLeaving ? "leaving" : ""}`}>
          <div className="preloaderShell">
            <span className="preloaderScrew preloaderScrewOne" />
            <span className="preloaderScrew preloaderScrewTwo" />
            <span className="preloaderScrew preloaderScrewThree" />
            <span className="preloaderScrew preloaderScrewFour" />

            <div className="preloaderScreen">
              <div className="preloaderHeader">
                <span>PlayDock MONO - 01</span>
                <strong>{formatBootNumber(bootProgress)}</strong>
              </div>

              <div className="preloaderCenter">
                <img
                  className="preloaderBrand"
                  src="/playdocklogo.svg"
                  alt="PlayDock"
                />

                <p>BOOTING MEDIA SYSTEM</p>

                <div className="preloaderDots">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>

            <div className="preloaderRail">
              <span>BOOT</span>
              <div>
                <i style={{ transform: `scaleX(${bootProgress / 100})` }} />
              </div>
              <span>{formatBootNumber(bootProgress)}%</span>
            </div>
          </div>
        </div>
      )}

      <nav className="nav">
        <span>PlayDock MONO - 01</span>
        <span>TACTILE VIDEO PLAYER</span>
      </nav>

      <div className="bigType" aria-hidden="true">
        <span>PLAYDOCK</span>
        <span>MONO</span>
        <span>VIDEO</span>
      </div>

      <section className="heroStage">
        <section className="console">
          <div className="redLatch" />

          <div className="screenFrame">
            <div
              ref={screenRef}
              className="screen"
              onDoubleClick={toggleFullscreen}
            >
              <video
                key={currentTrack.src}
                ref={videoRef}
                className={`videoScreen ${boostOn ? "boosted" : ""}`}
                src={currentTrack.src}
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={updateProgress}
                onEnded={handleVideoEnded}
                playsInline
              />

              {!hasStarted && (
                <div className="idleOverlay">
                  <div className="idleContent">
                    <img
                      className="idleLogoImage"
                      src="/playdocklogo.svg"
                      alt="PlayDock"
                    />

                    <p className="idleSub">PlayDock MONO - 01</p>

                    <div className="idleMinimalStatus">
                      <span>READY</span>
                      <i />
                      <span>{currentTrack.title}</span>
                    </div>

                    <p className="idleHint">PRESS START ON DECK</p>
                  </div>
                </div>
              )}

              <button className="screenFull" onClick={toggleFullscreen}>
                ⛶
              </button>

              <div className="screenTime">
                <span>{currentTrack.title}</span>
                <span>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="glassLayer" />
              <div className={`dimLayer ${dimOn ? "on" : ""}`} />
              <div className={`noiseLayer ${noiseOn ? "on" : ""}`} />
            </div>
          </div>

          <div className="controlDeck">
            <span className="screw screwOne" />
            <span className="screw screwTwo" />
            <span className="screw screwThree" />
            <span className="screw screwFour" />

            <div className="deckTop">
              <div className={`led ${isPlaying ? "active" : ""}`} />

              <button className="smallPill" onClick={togglePlay}>
                <HugeiconsIcon
                  icon={isPlaying ? PauseIcon : PlayIcon}
                  size={15}
                  color="currentColor"
                  strokeWidth={1.8}
                />
                Start
              </button>

              <button className="smallPill" onClick={cycleMode}>
                {mode}
              </button>

              <div className="deviceRead">
                <span>{currentTrack.title}</span>
                <span>{Math.round(progress)}%</span>
              </div>
            </div>

            <div className="hardwareGrid">
              <div className="mediaPanel">
                <div className="mediaButtonGrid">
                  <button
                    onClick={toggleAutoCycle}
                    className={autoCycle ? "utilityActive" : ""}
                  >
                    <strong>∞</strong>
                    <span>{autoCycle ? "Auto On" : "Auto Off"}</span>
                  </button>

                  <button onClick={cycleSpeed}>
                    <strong>{speed}×</strong>
                    <span>Speed</span>
                  </button>

                  <button
                    onClick={() => setNoiseOn((current) => !current)}
                    className={noiseOn ? "utilityActive" : ""}
                  >
                    <strong>TV</strong>
                    <span>{noiseOn ? "Clean" : "Noise"}</span>
                  </button>

                  <button
                    onClick={() => setDimOn((current) => !current)}
                    className={dimOn ? "utilityActive" : ""}
                  >
                    <strong>◐</strong>
                    <span>{dimOn ? "Dim On" : "Dim"}</span>
                  </button>

                  <button
                    onClick={() => setBoostOn((current) => !current)}
                    className={boostOn ? "utilityActive" : ""}
                  >
                    <strong>✦</strong>
                    <span>{boostOn ? "Boost" : "Sharp"}</span>
                  </button>

                  <button onClick={toggleFullscreen}>
                    <strong>⛶</strong>
                    <span>Full</span>
                  </button>
                </div>

                <div className="miniDisplay">
                  <div className="miniDisplayTop">
                    <span>UP NEXT</span>
                    <i>
                      {(currentTrackIndex + 1) % tracks.length + 1} /{" "}
                      {tracks.length}
                    </i>
                  </div>

                  <div className="miniScreenFrame">
                    <video
                      key={nextTrack.src}
                      className="miniScreen"
                      src={nextTrack.src}
                      autoPlay
                      muted
                      loop
                      playsInline
                    />
                  </div>

                  <div className="miniDisplayInfo">
                    <h4>{nextTrack.title}</h4>

                    <div className="miniMetaRow">
                      <span>NEXT IN QUEUE</span>
                      <strong>{Math.round(progress)}%</strong>
                    </div>

                    <div className="miniMetaRow">
                      <span>MODE</span>
                      <strong>{mode}</strong>
                    </div>

                    <div className="miniMetaRow">
                      <span>SPEED</span>
                      <strong>{speed}×</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="buttonPanel">
                <div className="knobColumn">
                  <div className="knobUnit">
                    <button
                      className={`hardwareKnob ${isMuted ? "knobMuted" : ""}`}
                      onPointerDown={(event) =>
                        handleKnobDrag(event, "volume")
                      }
                      onDoubleClick={toggleMute}
                      style={
                        {
                          "--angle": `${volume * 2.7 - 135}deg`,
                        } as CSSProperties
                      }
                    >
                      <span />
                    </button>
                    <p>VOL</p>
                  </div>

                  <div className="knobUnit">
                    <button
                      className="hardwareKnob"
                      onPointerDown={(event) => handleKnobDrag(event, "scrub")}
                      style={
                        {
                          "--angle": `${progress * 2.7 - 135}deg`,
                        } as CSSProperties
                      }
                    >
                      <span />
                    </button>
                    <p>SCRUB</p>
                  </div>
                </div>

                <div className="buttonMatrix">
                  <button onClick={togglePlay}>
                    <span>
                      <HugeiconsIcon
                        icon={isPlaying ? PauseIcon : PlayIcon}
                        size={20}
                        color="currentColor"
                        strokeWidth={1.8}
                      />
                    </span>
                    <em>{isPlaying ? "Pause" : "Play"}</em>
                  </button>

                  <button onClick={goToNextTrack}>
                    <span>▶▶</span>
                    <em>Next</em>
                  </button>

                  <button onClick={() => skipVideo(-5)}>
                    <span>−5</span>
                    <em>Back</em>
                  </button>

                  <button onClick={() => skipVideo(5)}>
                    <span>+5</span>
                    <em>Forward</em>
                  </button>

                  <button onClick={toggleMute}>
                    <span>
                      <HugeiconsIcon
                        icon={isMuted ? VolumeMute02Icon : VolumeHighIcon}
                        size={20}
                        color="currentColor"
                        strokeWidth={1.8}
                      />
                    </span>
                    <em>{isMuted ? "Muted" : "Audio"}</em>
                  </button>

                  <button onClick={toggleQueue}>
                    <span>
                      <HugeiconsIcon
                        icon={PlaylistIcon}
                        size={20}
                        color="currentColor"
                        strokeWidth={1.8}
                      />
                    </span>
                    <em>{queueOpen ? "Close" : "Queue"}</em>
                  </button>
                </div>
              </div>
            </div>

            <div className="timelineRail">
              <span>{currentTrack.title}</span>

              <input
                type="range"
                min="0"
                max="100"
                value={progress}
                onChange={(e) => seekVideo(Number(e.target.value))}
              />

              <span>{formatTime(currentTime)}</span>
            </div>
          </div>

          <aside className={`queuePanel ${queueOpen ? "open" : ""}`}>
            <span className="queueScrew queueScrewOne" />
            <span className="queueScrew queueScrewTwo" />
            <span className="queueScrew queueScrewThree" />
            <span className="queueScrew queueScrewFour" />

            <button className="queueClose" onClick={toggleQueue}>
              ×
            </button>

            <h3>QUEUE</h3>

            {tracks.map((track, index) => (
              <button
                key={track.title}
                className={
                  index === currentTrackIndex ? "queueTrack active" : "queueTrack"
                }
                onClick={() => handleSelectTrack(index)}
              >
                {track.title}
              </button>
            ))}

            <div className="queueStats">
              <p>Mode: {mode}</p>
              <p>Audio: {isMuted ? "Muted" : `${volume}%`}</p>
              <p>Noise: {noiseOn ? "On" : "Off"}</p>
              <p>Auto: {autoCycle ? "On" : "Off"}</p>
              <p>Speed: {speed}×</p>
            </div>
          </aside>
        </section>
      </section>
    </main>
  );
}

export default App;