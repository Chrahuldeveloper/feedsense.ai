"use client";
import dbService from "@/firebase/utils/db";
import { useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import {
  IoHappyOutline,
  IoSadOutline,
  IoBugOutline,
  IoChatbubbleEllipsesOutline,
  IoBulbOutline,
} from "react-icons/io5";
import { TbMoodSadDizzy } from "react-icons/tb";
import { IoIosStarOutline, IoMdStar } from "react-icons/io";
import { ToastContainer, toast } from "react-toastify";
import { FiMail, FiCheck, FiArrowRight } from "react-icons/fi";
import { HiOutlineSparkles } from "react-icons/hi2";

interface Feedback {
  emotion: string;
  feedback: string;
  Rating: number;
}

interface Emotion {
  title: string;
  emoji: JSX.Element;
  active: string;
}

interface Bug {
  email: string;
  priority: string;
  tittle: string;
  desc: string;
}

type Feature = Bug;

const fieldClass =
  "w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[15px] text-white placeholder:text-zinc-600 outline-none transition hover:border-white/20 focus:border-indigo-400/70 focus:bg-white/[0.05] focus:ring-4 focus:ring-indigo-400/15";

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between">
      <label className="text-sm font-medium text-zinc-200">{label}</label>
      {hint && <span className="text-xs text-zinc-500">{hint}</span>}
    </div>
    {children}
  </div>
);

const ratingLabels = ["Poor", "Fair", "Good", "Very good", "Excellent"];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const MIN_LOADER_MS = 1200;
const SUCCESS_MS = 2800;

/* ------------------------------------------------------------------ */
/*  Animated overlays (pure SVG + CSS, no external assets)             */
/* ------------------------------------------------------------------ */

const loadingMessages = [
  "Sending your feedback",
  "Securing your response",
  "Almost there",
];

const OrbitLoader = () => {
  const [msg, setMsg] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setMsg((m) => (m + 1) % loadingMessages.length),
      1100
    );
    return () => clearInterval(t);
  }, []);

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-32 w-32">
        {/* soft glow */}
        <div className="fsf-glow absolute inset-3 rounded-full bg-indigo-500/30 blur-2xl" />

        <svg viewBox="0 0 120 120" className="relative h-full w-full">
          <defs>
            <linearGradient id="fsf-grad-a" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
            <linearGradient id="fsf-grad-b" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
          </defs>

          {/* outer dashed ring */}
          <g className="fsf-spin-slow">
            <circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
              strokeDasharray="2 7"
              strokeLinecap="round"
            />
          </g>

          {/* middle gradient arc */}
          <g className="fsf-spin">
            <circle
              cx="60"
              cy="60"
              r="46"
              fill="none"
              stroke="url(#fsf-grad-a)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="90 200"
            />
          </g>

          {/* inner reverse arc */}
          <g className="fsf-spin-rev">
            <circle
              cx="60"
              cy="60"
              r="36"
              fill="none"
              stroke="url(#fsf-grad-b)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="50 180"
            />
          </g>

          {/* orbiting dots */}
          <g className="fsf-spin" style={{ animationDuration: "2.4s" }}>
            <circle cx="60" cy="4" r="3" fill="#a5b4fc" />
          </g>
          <g className="fsf-spin-rev" style={{ animationDuration: "3.2s" }}>
            <circle cx="60" cy="24" r="2.2" fill="#7dd3fc" />
          </g>
          <g className="fsf-spin" style={{ animationDuration: "4.4s" }}>
            <circle cx="60" cy="116" r="2.2" fill="#d8b4fe" />
          </g>
        </svg>

        {/* core */}
        <div className="absolute inset-0 grid place-items-center">
          <div className="fsf-core grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg shadow-indigo-500/40">
            <HiOutlineSparkles size={22} />
          </div>
        </div>
      </div>

      <p
        key={msg}
        className="fsf-msg mt-7 text-[15px] font-medium tracking-tight text-white"
      >
        {loadingMessages[msg]}
        <span className="fsf-dots" />
      </p>
      <p className="mt-1.5 text-xs text-zinc-500">This only takes a moment</p>
    </div>
  );
};

const burstParticles = Array.from({ length: 16 }, (_, i) => ({
  angle: (360 / 16) * i,
  dist: 70 + (i % 3) * 16,
  size: 5 + (i % 3) * 2,
  color: ["#34d399", "#818cf8", "#fbbf24", "#38bdf8"][i % 4],
  delay: (i % 4) * 30,
}));

const SuccessBurst = ({
  message,
  onClose,
}: {
  message: string;
  onClose: () => void;
}) => (
  <div className="flex flex-col items-center">
    <div className="relative h-32 w-32">
      {/* ripples */}
      <span className="fsf-ripple absolute inset-4 rounded-full border border-emerald-400/50" />
      <span
        className="fsf-ripple absolute inset-4 rounded-full border border-emerald-400/30"
        style={{ animationDelay: "0.25s" }}
      />

      {/* glow */}
      <div className="fsf-glow absolute inset-5 rounded-full bg-emerald-400/30 blur-2xl" />

      {/* burst particles */}
      <div className="absolute inset-0 grid place-items-center">
        {burstParticles.map((p, i) => (
          <span
            key={i}
            className="fsf-burst absolute rounded-full"
            style={
              {
                width: p.size,
                height: p.size,
                background: p.color,
                "--a": `${p.angle}deg`,
                "--d": `-${p.dist}px`,
                animationDelay: `${0.45 + p.delay / 1000}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      <svg viewBox="0 0 120 120" className="relative h-full w-full">
        <defs>
          <linearGradient id="fsf-ok" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6ee7b7" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r="40"
          className="fsf-fill-in"
          fill="rgba(16,185,129,0.14)"
        />
        <circle
          cx="60"
          cy="60"
          r="40"
          fill="none"
          stroke="url(#fsf-ok)"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="252"
          strokeDashoffset="252"
          className="fsf-draw-ring"
          style={{ transformOrigin: "60px 60px", transform: "rotate(-90deg)" }}
        />
        <path
          d="M42 61 L54 73 L79 47"
          fill="none"
          stroke="url(#fsf-ok)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="60"
          strokeDashoffset="60"
          className="fsf-draw-check"
        />
      </svg>
    </div>

    <h3 className="fsf-rise mt-6 text-xl font-semibold tracking-tight text-white" style={{ animationDelay: "0.55s" }}>
      {message}
    </h3>
    <p className="fsf-rise mt-1.5 text-sm text-zinc-400" style={{ animationDelay: "0.7s" }}>
      Your response has been delivered.
    </p>

    <button
      type="button"
      onClick={onClose}
      className="fsf-rise mt-6 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2 text-[13px] font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
      style={{ animationDelay: "0.85s" }}
    >
      Done
    </button>

    <div className="mt-6 h-[3px] w-40 overflow-hidden rounded-full bg-white/10">
      <div
        className="fsf-timer h-full rounded-full bg-gradient-to-r from-emerald-400 to-indigo-400"
        style={{ animationDuration: `${SUCCESS_MS}ms` }}
      />
    </div>
  </div>
);

const ErrorState = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex flex-col items-center text-center">
    <div className="fsf-shake relative h-28 w-28">
      <span className="fsf-ripple absolute inset-3 rounded-full border border-rose-400/40" />
      <div className="fsf-glow absolute inset-4 rounded-full bg-rose-500/25 blur-2xl" />
      <svg viewBox="0 0 120 120" className="relative h-full w-full">
        <circle cx="60" cy="60" r="40" fill="rgba(244,63,94,0.12)" className="fsf-fill-in" />
        <circle
          cx="60"
          cy="60"
          r="40"
          fill="none"
          stroke="#fb7185"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="252"
          strokeDashoffset="252"
          className="fsf-draw-ring"
          style={{ transformOrigin: "60px 60px", transform: "rotate(-90deg)" }}
        />
        <path
          d="M46 46 L74 74"
          stroke="#fb7185"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="40"
          strokeDashoffset="40"
          className="fsf-draw-check"
        />
        <path
          d="M74 46 L46 74"
          stroke="#fb7185"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="40"
          strokeDashoffset="40"
          className="fsf-draw-check"
          style={{ animationDelay: "0.95s" }}
        />
      </svg>
    </div>
    <p className="fsf-rise mt-5 text-base font-semibold text-white" style={{ animationDelay: "0.6s" }}>
      Website Stopped Collecting Feedbacks
    </p>
    <button
      type="button"
      onClick={onRetry}
      className="fsf-rise mt-5 rounded-full border border-white/10 bg-white/[0.04] px-5 py-2 text-[13px] font-medium text-zinc-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
      style={{ animationDelay: "0.8s" }}
    >
      Try again
    </button>
  </div>
);

/* ------------------------------------------------------------------ */
/*  Form                                                               */
/* ------------------------------------------------------------------ */

const Form = () => {
  const { userID, websiteID } = useParams();
  const [selectedEmotion, setSelectedEmotion] = useState<number | null>(null);
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, seterror] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>({
    emotion: "",
    feedback: "",
    Rating: 0,
  });
  const db = new dbService();

  const emotions: Emotion[] = [
    {
      title: "Happy",
      emoji: <IoHappyOutline size={32} />,
      active: "border-emerald-400/60 bg-emerald-400/10 text-emerald-300",
    },
    {
      title: "Neutral",
      emoji: <IoSadOutline size={32} />,
      active: "border-amber-400/60 bg-amber-400/10 text-amber-300",
    },
    {
      title: "Sad",
      emoji: <TbMoodSadDizzy size={32} />,
      active: "border-rose-400/60 bg-rose-400/10 text-rose-300",
    },
  ];

  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const sections = [
    {
      image: <IoChatbubbleEllipsesOutline size={20} />,
      tittle: "General Feedback",
    },
    {
      image: <IoBugOutline size={20} />,
      tittle: "Bug Report",
    },
    {
      image: <IoBulbOutline size={20} />,
      tittle: "Feature Request",
    },
  ];

  const [selectedSection, setselectedSection] =
    useState<string>("General Feedback");

  const priorities = [
    { name: "Low Priority", color: "bg-green-500" },
    { name: "Medium Priority", color: "bg-yellow-500" },
    { name: "High Priority", color: "bg-red-500" },
  ];

  const [selected, setSelected] = useState(priorities[1]);
  const [open, setOpen] = useState(false);

  const [bug, setbug] = useState<Bug>({
    email: "",
    priority: "",
    tittle: "",
    desc: "",
  });

  const [feature, setfeature] = useState<Feature>({
    email: "",
    priority: "",
    tittle: "",
    desc: "",
  });

  // auto-dismiss success overlay
  useEffect(() => {
    if (!successMsg) return;
    const t = setTimeout(() => setSuccessMsg(null), SUCCESS_MS);
    return () => clearTimeout(t);
  }, [successMsg]);

  const saveFeedBack = async () => {
    const started = Date.now();
    try {
      const isSubscribed = await db.checkifSubscribed(
        userID.toString(),
        decodeURIComponent(websiteID.toString())
      );
      if (isSubscribed) {
        const savefeedback = {
          emotion: feedback.emotion,
          feedback: feedback.feedback,
          Rating: selectedRating,
        };
        await db.saveFeedback(
          userID.toString(),
          websiteID.toString(),
          savefeedback
        );
        setFeedback({ emotion: "", feedback: "", Rating: 0 });
        setSelectedEmotion(null);
        setSelectedRating(0);
        await wait(Math.max(0, MIN_LOADER_MS - (Date.now() - started)));
        setSuccessMsg("Thank you for your feedback!");
      } else {
        toast("The website is Not subscribed to Feedsenseai.");
      }
    } catch (error) {
      console.log(error);
      seterror(true);
    }
  };

  const saveBug = async () => {
    const started = Date.now();
    try {
      const isSubscribed = await db.checkifSubscribed(
        userID.toString(),
        decodeURIComponent(websiteID.toString())
      );
      if (isSubscribed) {
        await db.saveBug(userID.toString(), websiteID.toString(), bug);
        setbug({
          desc: "",
          tittle: "",
          email: "",
          priority: "",
        });
        await wait(Math.max(0, MIN_LOADER_MS - (Date.now() - started)));
        setSuccessMsg("Bug report submitted!");
      } else {
        toast("The website is Not subscribed to Feedsenseai.");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveFeature = async () => {
    const started = Date.now();
    try {
      const isSubscribed = await db.checkifSubscribed(
        userID.toString(),
        decodeURIComponent(websiteID.toString())
      );

      if (isSubscribed) {
        await db.saveFeature(userID.toString(), websiteID.toString(), feature);
        setfeature({
          desc: "",
          tittle: "",
          email: "",
          priority: "",
        });
        await wait(Math.max(0, MIN_LOADER_MS - (Date.now() - started)));
        setSuccessMsg("Feature request submitted!");
      } else {
        toast("The website is Not subscribed to Feedsenseai.");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveSectionData = async () => {
    if (loading) return;
    setLoading(true);
    try {
      if (selectedSection === "General Feedback") {
        await saveFeedBack();
      } else if (selectedSection === "Bug Report") {
        await saveBug();
      } else {
        await saveFeature();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const sectionIndex = Math.max(
    0,
    sections.findIndex((s) => s.tittle === selectedSection)
  );

  const shortLabels = ["General", "Bug report", "Feature"];

  const renderIssueForm = (kind: "bug" | "feature") => {
    const data = kind === "bug" ? bug : feature;
    const update = (patch: Partial<Bug>) =>
      kind === "bug"
        ? setbug({ ...bug, ...patch })
        : setfeature({ ...feature, ...patch });

    return (
      <div className="space-y-6">
        <Field label="Email*">
          <div className="relative">
            <FiMail
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              placeholder="you@example.com"
              value={data.email}
              onChange={(e) => update({ email: e.target.value })}
              className={`${fieldClass} pl-11`}
            />
          </div>
        </Field>

        <Field label="Priority">
          <div role="radiogroup" className="grid grid-cols-3 gap-2">
            {priorities.map((priority) => {
              const active = selected.name === priority.name;
              return (
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  key={priority.name}
                  onClick={() => {
                    setSelected(priority);
                    setOpen(false);
                    update({ priority: priority.name });
                  }}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition ${
                    active
                      ? "border-indigo-400/60 bg-indigo-400/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                  }`}
                >
                  <span className={`h-2 w-2 rounded-full ${priority.color}`} />
                  {priority.name.replace(" Priority", "")}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Title*">
          <input
            type="text"
            value={data.tittle}
            onChange={(e) => update({ tittle: e.target.value })}
            placeholder={
              kind === "bug"
                ? "Brief description of the bug"
                : "Short summary of your idea"
            }
            className={fieldClass}
          />
        </Field>

        <Field label="Description*" hint={`${data.desc.length} characters`}>
          <textarea
            cols={10}
            rows={6}
            value={data.desc}
            onChange={(e) => update({ desc: e.target.value })}
            placeholder={
              kind === "bug"
                ? "What happened, and what did you expect? Include steps to reproduce."
                : "Tell us what you would like and how it would help you"
            }
            className={`${fieldClass} resize-none leading-6`}
          ></textarea>
        </Field>
      </div>
    );
  };

  const activeRating = hoveredRating ?? selectedRating;

  // which overlay (if any) is visible
  const overlay: "error" | "loading" | "success" | null = error
    ? "error"
    : loading
    ? "loading"
    : successMsg
    ? "success"
    : null;

  return (
    <div className="fsf-root relative min-h-screen w-full bg-[#09090b] text-zinc-200 antialiased">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .fsf-root { font-family: 'Inter', ui-sans-serif, system-ui, sans-serif; }

        @keyframes fsf-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
        .fsf-card { animation: fsf-in .5s cubic-bezier(.2,.7,.2,1) both; }

        /* overlay */
        @keyframes fsf-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fsf-panel { from { opacity: 0; transform: translateY(14px) scale(.96); } to { opacity: 1; transform: none; } }
        .fsf-overlay { animation: fsf-fade .3s ease both; }
        .fsf-panel { animation: fsf-panel .45s cubic-bezier(.2,.8,.2,1) both; }

        /* loader */
        @keyframes fsf-spin { to { transform: rotate(360deg); } }
        .fsf-spin { transform-origin: 60px 60px; animation: fsf-spin 1.6s linear infinite; }
        .fsf-spin-rev { transform-origin: 60px 60px; animation: fsf-spin 2.2s linear infinite reverse; }
        .fsf-spin-slow { transform-origin: 60px 60px; animation: fsf-spin 14s linear infinite; }

        @keyframes fsf-core { 0%,100% { transform: scale(.92); } 50% { transform: scale(1.08); } }
        .fsf-core { animation: fsf-core 1.6s ease-in-out infinite; }

        @keyframes fsf-glow { 0%,100% { opacity: .55; transform: scale(.9); } 50% { opacity: 1; transform: scale(1.1); } }
        .fsf-glow { animation: fsf-glow 2.2s ease-in-out infinite; }

        @keyframes fsf-msg { from { opacity: 0; transform: translateY(6px); filter: blur(3px); } to { opacity: 1; transform: none; filter: blur(0); } }
        .fsf-msg { animation: fsf-msg .4s ease both; }

        @keyframes fsf-dots { 0% { content: ''; } 25% { content: '.'; } 50% { content: '..'; } 75%,100% { content: '...'; } }
        .fsf-dots::after { content: ''; animation: fsf-dots 1.2s steps(1) infinite; display: inline-block; width: 1em; text-align: left; }

        /* success / error */
        @keyframes fsf-draw { to { stroke-dashoffset: 0; } }
        .fsf-draw-ring { animation: fsf-draw .7s cubic-bezier(.65,0,.35,1) .1s forwards; }
        .fsf-draw-check { animation: fsf-draw .45s cubic-bezier(.65,0,.35,1) .65s forwards; }

        @keyframes fsf-fill { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: scale(1); } }
        .fsf-fill-in { transform-origin: 60px 60px; animation: fsf-fill .5s ease .5s both; }

        @keyframes fsf-ripple { 0% { transform: scale(.7); opacity: .8; } 100% { transform: scale(1.9); opacity: 0; } }
        .fsf-ripple { animation: fsf-ripple 1.6s ease-out .55s infinite; opacity: 0; }

        @keyframes fsf-burst {
          0%   { transform: rotate(var(--a)) translateY(0) scale(0); opacity: 0; }
          15%  { opacity: 1; transform: rotate(var(--a)) translateY(calc(var(--d) * .3)) scale(1.2); }
          100% { transform: rotate(var(--a)) translateY(var(--d)) scale(0); opacity: 0; }
        }
        .fsf-burst { animation: fsf-burst .9s cubic-bezier(.2,.8,.3,1) both; opacity: 0; }

        @keyframes fsf-rise { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        .fsf-rise { animation: fsf-rise .5s cubic-bezier(.2,.8,.2,1) both; }

        @keyframes fsf-timer { from { width: 100%; } to { width: 0%; } }
        .fsf-timer { animation-name: fsf-timer; animation-timing-function: linear; animation-fill-mode: forwards; }

        @keyframes fsf-shake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 40% { transform: translateX(6px); } 60% { transform: translateX(-4px); } 80% { transform: translateX(3px); } }
        .fsf-shake { animation: fsf-shake .5s ease .9s both; }

        @media (prefers-reduced-motion: reduce) {
          .fsf-card, .fsf-overlay, .fsf-panel, .fsf-spin, .fsf-spin-rev, .fsf-spin-slow,
          .fsf-core, .fsf-glow, .fsf-ripple, .fsf-burst, .fsf-shake, .fsf-rise, .fsf-msg { animation: none !important; opacity: 1; }
          .fsf-draw-ring, .fsf-draw-check { animation-duration: .01s !important; }
        }
      `}</style>

      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[26rem] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(129,140,248,0.09),transparent)]"
      />

      {overlay && (
        <div
          className="fsf-overlay fixed inset-0 z-50 flex h-full items-center justify-center bg-[#09090b]/85 px-6 backdrop-blur-md"
          role="status"
          aria-live="polite"
        >
          <div key={overlay} className="fsf-panel -mt-6 mx-auto max-w-xs">
            {overlay === "loading" && <OrbitLoader />}
            {overlay === "success" && (
              <SuccessBurst
                message={successMsg ?? ""}
                onClose={() => setSuccessMsg(null)}
              />
            )}
            {overlay === "error" && (
              <ErrorState onRetry={() => seterror(false)} />
            )}
          </div>
        </div>
      )}

      <div className="relative z-10 flex min-h-screen items-start justify-center px-4 py-8 sm:items-center sm:py-14">
        <div className="fsf-card w-full max-w-[560px]">
          <div className="mb-6 flex items-center justify-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-500 text-white">
              <HiOutlineSparkles size={18} />
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-white">
              FeedSense.ai
            </span>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111113] shadow-2xl shadow-black/50">
            {/* header */}
            <div className="px-6 pb-2 pt-8 text-center sm:px-9 sm:pt-10">
              <h1 className="text-[28px] font-semibold leading-tight tracking-tight text-white sm:text-[32px]">
                We Value Your Feedback
              </h1>
              <p className="mx-auto mt-3 max-w-sm text-[15px] leading-6 text-zinc-400">
                Help us improve our service by sharing your thoughts and
                experiences.
              </p>
            </div>

            <div className="px-6 pb-7 pt-7 sm:px-9">
              <div
                role="tablist"
                className="relative grid grid-cols-3 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-lg bg-white/[0.09] ring-1 ring-inset ring-white/10 transition-transform duration-300 ease-out"
                  style={{ transform: `translateX(${sectionIndex * 100}%)` }}
                />
                {sections.map((i, id) => {
                  const active = selectedSection === i.tittle;
                  return (
                    <button
                      type="button"
                      role="tab"
                      aria-selected={active}
                      key={id}
                      onClick={() => {
                        setselectedSection(i.tittle);
                      }}
                      className={`relative z-10 flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-[13px] font-medium transition-colors ${
                        active ? "text-white" : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      <span className="hidden sm:inline">{i.image}</span>
                      {shortLabels[id]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-white/[0.06]" />

            <div className="px-6 py-7 sm:px-9 sm:py-8">
              {selectedSection === "General Feedback" ? (
                <div className="space-y-8">
                  <div>
                    <div className="flex items-baseline justify-between">
                      <h2 className="text-sm font-medium text-zinc-200">Rate Us</h2>
                      <p className="text-xs text-zinc-500">
                        {activeRating > 0
                          ? `${ratingLabels[activeRating - 1]} · ${selectedRating} out of 5 stars`
                          : `${selectedRating} out of 5 stars`}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <button
                          type="button"
                          aria-label={`${i} star${i > 1 ? "s" : ""}`}
                          key={i}
                          onMouseEnter={() => setHoveredRating(i)}
                          onMouseLeave={() => setHoveredRating(null)}
                          onClick={() => setSelectedRating(i)}
                          className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/25"
                        >
                          {i <= activeRating ? (
                            <IoMdStar size={34} className="text-amber-300" />
                          ) : (
                            <IoIosStarOutline size={34} className="text-zinc-700" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Field
                    label="Your feedback"
                    hint={`${feedback.feedback.length} characters`}
                  >
                    <textarea
                      value={feedback.feedback}
                      placeholder="Tell us what you think"
                      onChange={(e) =>
                        setFeedback({ ...feedback, feedback: e.target.value })
                      }
                      cols={20}
                      rows={5}
                      className={`${fieldClass} resize-none leading-6`}
                    />
                  </Field>

                  <div>
                    <h2 className="text-sm font-medium text-zinc-200">
                      How was your experience*
                    </h2>
                    <div role="radiogroup" className="mt-3 grid grid-cols-3 gap-3">
                      {emotions.map((emotion, idx) => {
                        const active = selectedEmotion === idx;
                        return (
                          <button
                            type="button"
                            role="radio"
                            aria-checked={active}
                            key={idx}
                            onClick={() => {
                              setSelectedEmotion(idx);
                              setFeedback({
                                ...feedback,
                                emotion: emotion.title,
                              });
                            }}
                            className={`relative flex flex-col items-center gap-2.5 rounded-xl border px-3 py-5 transition-all duration-200 ${
                              active
                                ? emotion.active
                                : "border-white/10 bg-white/[0.03] text-zinc-500 hover:border-white/20 hover:text-zinc-300"
                            }`}
                          >
                            {active && (
                              <span className="absolute right-2.5 top-2.5 grid h-4 w-4 place-items-center rounded-full bg-current">
                                <FiCheck size={10} strokeWidth={4} className="text-[#111113]" />
                              </span>
                            )}
                            {emotion.emoji}
                            <span className="text-[13px] font-medium">
                              {emotion.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : selectedSection === "Bug Report" ? (
                renderIssueForm("bug")
              ) : (
                renderIssueForm("feature")
              )}

              <button
                onClick={saveSectionData}
                className="group mt-9 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3.5 text-[15px] font-semibold text-white transition hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/30 active:scale-[0.99]"
              >
                Share Insights
                <FiArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </button>
            </div>
          </div>

          <p className="mt-6 flex items-center justify-center gap-2 text-xs text-zinc-600">
            <HiOutlineSparkles size={14} />
            Powered by FeedSenseAI
          </p>
        </div>
        <ToastContainer theme="dark" toastClassName={"custom-toast"} />
      </div>
    </div>
  );
};

export default Form;




