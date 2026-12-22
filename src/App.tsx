import React, { useState, useRef, useEffect } from "react";
import { marked } from "marked";
import {
  Lightbulb,
  Send,
  Trash2,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Sparkles,
  GraduationCap,
  AlertCircle,
  Square,
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  isStreaming?: boolean;
}

const BAYMAX_LOGO_SRC = "/assets/aistudio/logo_7a720e8f.png";

// Full BAYMAX lockup cropped tightly to eliminate excess canvas padding
function BaymaxHeaderLogo() {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="text-base font-extrabold tracking-tight text-[#141A29] inline-flex items-baseline shrink-0">
        BAYMAX
        <span className="w-1.5 h-1.5 rounded-full bg-[#D90429] ml-0.5 mb-0.5" aria-hidden="true" />
      </span>
    );
  }

  return (
    <div className="relative overflow-hidden bg-white shrink-0 select-none w-[108px] h-[36px] sm:w-[116px] sm:h-[38px]">
      <img
        src={BAYMAX_LOGO_SRC}
        alt="BAYMAX"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="absolute max-w-none max-h-none pointer-events-none mix-blend-multiply w-[160.77%] h-[273.42%] -left-[30.26%] -top-[87.16%]"
      />
    </div>
  );
}

// Compact BAYMAX "B" mark cropped cleanly from the attached logo for avatars & narrow screens
function BaymaxMark({ className = "w-8 h-8" }: { className?: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`${className} relative rounded-xl overflow-hidden bg-white border border-[#141A29]/12 shrink-0 flex items-center justify-center select-none`}
    >
      {failed ? (
        <span className="text-sm font-extrabold text-[#141A29] leading-none">
          B<span className="text-[#D90429]">.</span>
        </span>
      ) : (
        <img
          src={BAYMAX_LOGO_SRC}
          alt="BAYMAX"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="absolute max-w-none max-h-none pointer-events-none mix-blend-multiply w-[480%] h-[270%] -left-[81.43%] -top-[85.36%]"
        />
      )}
    </div>
  );
}

// Preset suggested chips shown below the header
const SUGGESTED_CHIPS = [
  { label: "🌱 Photosynthesis metaphor", prompt: "Explain Photosynthesis using an easy real-world metaphor" },
  { label: "📐 Calculus Quiz", prompt: "Explain the intuitive meaning of Calculus Derivatives with a visual analogy" },
  { label: "🏛️ French Revolution causes", prompt: "Explain the main causes of the French Revolution using a visual storytelling analogy" },
  { label: "🧠 Neural Networks 101", prompt: "How do Artificial Neural Networks learn? Explain like I'm 10 with a real-world analogy" },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-bot",
      sender: "bot",
      text: `ආයුබෝවන්! මම ඔයාගේ AI Study Buddy - **Nelli**! ✨\n\nඕනෑම අමාරු පාඩමක්, theory එකක් ලේසියෙන්ම තේරෙන visual analogies සහ stories වලින් පැහැදිලි කරලා දෙන්න මම ලෑස්තියි. මොකක්ද අද අපි ඉගෙනගන්නේ? මට ඕනෑම topic එකක් දෙන්න!`,
      timestamp: "Just now",
    },
    {
      id: "demo-user",
      sender: "user",
      text: "Can you explain the Feynman Technique in simple terms?",
      timestamp: "2m ago",
    },
    {
      id: "demo-bot",
      sender: "bot",
      text: `හායි යාලුවේ! **Feynman Technique** කියන්නේ නොබෙල් ත්‍යාගය දිනපු රිචඩ් ෆයින්මන් (Richard Feynman) හොයාගත්ත, ඕනෑම අමාරු දෙයක් හිතට කාවදින්නම තේරුම් ගන්න පුළුවන් සුපිරිම ක්‍රමයක්! 🎯

මේක හරියට මෙහෙම හිතන්නකෝ: ඔයා අලුත් මැජික් ට්‍රික් එකක් ඉගෙන ගත්තා කියලා හිතන්න. ඒක ඇත්තටම දන්නවද කියලා බලන්න හොඳම විදිය තමයි පොඩි ළමයෙකුට ඒක ලේසියෙන්ම පෙන්නලා තේරුම් කරලා දෙන එක.

මේකට තියෙන්නේ පියවර 4යි:

1. **තේරුම් ගන්න ඕන මාතෘකාව තෝරාගන්න:** ඔයාට අමාරු ඕනෑම Concept එකක් කොළයක උඩින් ලියාගන්න.
2. **අවුරුදු 10ක පොඩි ළමයෙකුට කියලා දෙනවා වගේ පැහැදිලි කරන්න:** ලොකු වචන (jargon) නැතුව, හරිම සරල භාෂාවෙන්, උදාහරණ පාවිච්චි කරලා ශබ්ද නගලා කියන්න.
3. **හිරවෙන තැන් අඳුනගන්න:** කියලා දෙද්දී ඔයාට මතක නැති හෝ හිරවෙන තැන් අනිවාර්යයෙන්ම සටහන් කරගෙන, ආයෙත් පොත හෝ Notes බලලා ඒ හිඩැස පුරවන්න.
4. **සරල කරලා කතාන්දරයක් වගේ ගලපන්න:** ඔයාගේ පැහැදිලි කිරීම තවත් සරල කරලා, හොඳ උපමා (analogies) දාලා හරියට කතාවක් වගේ සකස් කරන්න.

> 💡 *"If you can't explain it simply, you don't understand it well enough."*

---

### Key Points for Exams
- **Concept Origin:** Formulated by Nobel Prize physicist Richard Feynman to expose gaps in learning.
- **The 4 Steps:** 1) Choose a concept, 2) Teach to a child/beginner, 3) Identify gaps & revisit source, 4) Simplify & refine with analogies.
- **Exam Benefit:** Eliminates "illusion of explanatory depth" and ensures true conceptual mastery for exam questions.`,
      timestamp: "1m ago",
    },
  ]);

  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [socraticMode, setSocraticMode] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Auto-scroll on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSpeak = (id: string, text: string) => {
    if (!("speechSynthesis" in window)) return;

    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Clean markdown symbols for cleaner voice speech
    const cleanText = text
      .replace(/[*#>`_-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.05;

    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);

    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleResetSession = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    setErrorMsg(null);
    setMessages([
      {
        id: "initial-bot-fresh",
        sender: "bot",
        text: `Session reset! ✨ What topic would you like to explore next? Feel free to ask anything or tap one of the suggested topics above!`,
        timestamp: "Just now",
      },
    ]);
    inputRef.current?.focus();
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isLoading) return;

    setErrorMsg(null);
    const userMsgId = `user-${Date.now()}`;
    const botMsgId = `bot-${Date.now()}`;

    const newMessages: Message[] = [
      ...messages,
      {
        id: userMsgId,
        sender: "user",
        text: query,
        timestamp: "Just now",
      },
      {
        id: botMsgId,
        sender: "bot",
        text: "",
        timestamp: "Just now",
        isStreaming: true,
      },
    ];

    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    // Build chat history context for multi-turn learning
    const historyPayload = messages
      .filter((m) => m.text && !m.isStreaming)
      .slice(-6)
      .map((m) => ({
        role: m.sender === "user" ? ("user" as const) : ("model" as const),
        content: m.text,
      }));

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: query,
          history: historyPayload,
          stream: true,
          socraticMode,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        let errJson: any = null;
        try {
          errJson = await response.json();
        } catch {
          // ignore
        }
        throw new Error(
          errJson?.error || `Server responded with status ${response.status}`
        );
      }

      // Check if response is event stream
      const contentType = response.headers.get("content-type") || "";

      if (contentType.includes("text/event-stream") && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let accumulatedText = "";
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith("data:")) continue;

            const payloadStr = trimmed.slice(5).trim();
            if (payloadStr === "[DONE]") {
              break;
            }

            try {
              const data = JSON.parse(payloadStr);
              if (data.text) {
                accumulatedText += data.text;
                setMessages((prev) =>
                  prev.map((msg) =>
                    msg.id === botMsgId
                      ? { ...msg, text: accumulatedText, isStreaming: true }
                      : msg
                  )
                );
              }
              if (data.error) {
                throw new Error(data.error);
              }
            } catch (err: any) {
              if (err?.message && err.message !== "Unexpected end of JSON input") {
                console.warn("Parse warning:", err);
              }
            }
          }
        }

        // Finalize streaming
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId
              ? {
                  ...msg,
                  text:
                    accumulatedText ||
                    "I had trouble formulating that explanation. Please try asking again!",
                  isStreaming: false,
                }
              : msg
          )
        );
      } else {
        // Fallback JSON response
        const data = await response.json();
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId
              ? {
                  ...msg,
                  text: data.reply || "No response received.",
                  isStreaming: false,
                }
              : msg
          )
        );
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        // User stopped generation manually
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId ? { ...msg, isStreaming: false } : msg
          )
        );
      } else {
        console.error("Chat error:", err);
        setErrorMsg(err.message || "Failed to reach Study Buddy server.");
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === botMsgId
              ? {
                  ...msg,
                  text: `⚠️ **Unable to complete explanation:** ${
                    err.message || "Network error. Please try again."
                  }`,
                  isStreaming: false,
                }
              : msg
          )
        );
      }
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  // Helper to render markdown safely
  const renderMarkdown = (content: string) => {
    try {
      const rawHtml = marked.parse(content, { breaks: true, gfm: true }) as string;
      return { __html: rawHtml };
    } catch {
      return { __html: content };
    }
  };

  return (
    <div className="w-full min-h-screen bg-white flex items-center justify-center p-0 sm:p-4 md:p-6">
      {/* Main Chat Shell */}
      <div className="w-full max-w-4xl h-screen sm:h-[92vh] max-h-[960px] flex flex-col bg-white sm:rounded-3xl border-0 sm:border sm:border-[#141A29]/12 shadow-none sm:shadow-[0_18px_50px_-24px_rgba(20,26,41,0.18)] overflow-hidden relative">
        
        {/* 1. Header Area */}
        <header className="flex-none px-4 sm:px-7 py-3.5 sm:py-4 bg-white border-b border-[#E5E9F0] flex items-center justify-between gap-3 z-20">
          <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
            {/* BAYMAX Logo */}
            <button
              type="button"
              onClick={() => inputRef.current?.focus()}
              aria-label="Focus topic input"
              className="shrink-0 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]/40 rounded-lg cursor-pointer transition-transform duration-150 hover:scale-[1.02]"
            >
              <div className="hidden sm:flex items-center">
                <BaymaxHeaderLogo />
              </div>
              <div className="flex sm:hidden items-center">
                <BaymaxMark className="w-10 h-10" />
              </div>
            </button>

            <div className="hidden sm:block h-7 w-px bg-[#E5E9F0] shrink-0" aria-hidden="true" />

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-[#141A29] truncate">
                  My Study Buddy
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#D90429]/[0.07] text-[#D90429] border border-[#D90429]/20 shrink-0 whitespace-nowrap">
                  Nelli
                </span>
              </div>
              <p className="text-xs text-[#64748B] font-medium mt-0.5 truncate">
                Ready to explore any subject with you
              </p>
            </div>
          </div>

          {/* Action buttons on header */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleResetSession}
              title="Reset current conversation"
              className="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold text-[#141A29] bg-white hover:bg-[#F5F7FA] active:scale-[0.98] transition-all border border-[#141A29]/25 hover:border-[#141A29]/60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]/30"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5 text-[#141A29]/70" />
              <span className="hidden sm:inline">Reset Session</span>
              <span className="sm:hidden">Reset</span>
            </button>

            <div className="h-5 w-px bg-[#E5E9F0] hidden sm:block" aria-hidden="true" />

            {/* Socratic Mode Toggle */}
            <button
              type="button"
              onClick={() => setSocraticMode(!socraticMode)}
              aria-pressed={socraticMode}
              title={
                socraticMode
                  ? "Socratic Mode is ON: Guiding questions included"
                  : "Click to enable Socratic Mode (guided learning questions)"
              }
              className={`text-xs font-semibold px-3 py-2 rounded-xl border transition-all duration-150 cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]/30 ${
                socraticMode
                  ? "bg-[#141A29] text-white border-[#141A29]"
                  : "bg-[#F5F7FA] hover:bg-[#EBEEF3] text-[#141A29] border-[#141A29]/25 hover:border-[#141A29]/60"
              }`}
            >
              <GraduationCap
                className={`w-3.5 h-3.5 ${
                  socraticMode ? "text-[#D90429]" : "text-[#141A29]/75"
                }`}
              />
              <span>Socratic Mode</span>
              {socraticMode && (
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[#D90429] ml-0.5 shrink-0"
                  aria-hidden="true"
                />
              )}
            </button>
          </div>
        </header>

        {/* Suggested Topics Quick-Bar */}
        <div className="flex-none px-4 sm:px-7 py-2.5 bg-[#F5F7FA] border-b border-[#E5E9F0] flex items-center gap-2 overflow-x-auto custom-scrollbar text-xs">
          <span className="text-[#5A6578] font-semibold whitespace-nowrap flex items-center gap-1.5 pl-0.5 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-[#D90429]" />
            Try:
          </span>
          {SUGGESTED_CHIPS.map((chip, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(chip.prompt)}
              className="whitespace-nowrap shrink-0 px-3 py-1.5 bg-[#F5F7FA] hover:bg-white hover:text-[#141A29] hover:border-[#141A29]/40 border border-[#D8DEE8] rounded-full text-[#374151] font-medium transition-all duration-150 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]/30"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {/* Error notification banner if any */}
        {errorMsg && (
          <div className="flex-none px-5 py-2.5 bg-[#D90429]/[0.06] border-b border-[#D90429]/20 text-[#141A29] text-xs flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 text-[#D90429] flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-[#D90429] hover:text-[#B80322] font-semibold ml-3 cursor-pointer whitespace-nowrap shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* 2. Chat History Area */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-7 py-6 space-y-6 custom-scrollbar bg-white">
          
          {/* Centered Session Label */}
          <div className="flex items-center justify-center my-1">
            <span className="text-[11px] font-medium text-[#64748B] tracking-wide">
              Today&apos;s Learning Session
            </span>
          </div>

          {messages.map((message) => {
            const isUser = message.sender === "user";

            if (isUser) {
              return (
                <div
                  key={message.id}
                  className="flex items-end justify-end space-x-2 max-w-xl ml-auto animate-fade-in-up"
                >
                  <div className="flex flex-col items-end space-y-1">
                    <span className="text-xs font-semibold text-[#5A6578] mr-1">
                      You
                    </span>
                    {/* User bubble in Deep Navy */}
                    <div className="bg-[#141A29] text-white rounded-2xl rounded-br-sm px-4 py-3 text-sm leading-relaxed break-words max-w-full">
                      {message.text}
                    </div>
                    <span className="text-[11px] text-[#64748B] mr-1">
                      {message.timestamp}
                    </span>
                  </div>
                </div>
              );
            }

            // Bot message
            return (
              <div
                key={message.id}
                className="flex items-start space-x-3 max-w-2xl animate-fade-in-up group"
              >
                <div className="mt-1 flex-shrink-0">
                  <BaymaxMark className="w-8 h-8" />
                </div>

                <div className="flex flex-col space-y-1 flex-1 min-w-0">
                  <div className="flex items-center justify-between ml-0.5">
                    <span className="text-xs font-semibold text-[#141A29] flex items-center gap-1.5">
                      <span>My Study Buddy</span>
                      <span className="text-[#64748B] font-normal">· Nelli</span>
                    </span>

                    {/* Quick actions for bot message: Copy & Listen */}
                    {!message.isStreaming && message.text && (
                      <div className="flex items-center space-x-1 opacity-80 sm:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleCopy(message.id, message.text)}
                          title={copiedId === message.id ? "Copied" : "Copy explanation"}
                          aria-label={copiedId === message.id ? "Copied" : "Copy explanation"}
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#141A29] hover:bg-[#F5F7FA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]/30"
                        >
                          {copiedId === message.id ? (
                            <Check className="w-3.5 h-3.5 text-[#141A29]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSpeak(message.id, message.text)}
                          title={
                            speakingId === message.id
                              ? "Stop voice playback"
                              : "Listen with voice read-aloud"
                          }
                          aria-label={
                            speakingId === message.id
                              ? "Stop voice playback"
                              : "Listen with voice read-aloud"
                          }
                          className="p-1.5 rounded-lg text-[#64748B] hover:text-[#141A29] hover:bg-[#F5F7FA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D90429]/30"
                        >
                          {speakingId === message.id ? (
                            <VolumeX className="w-3.5 h-3.5 text-[#D90429]" />
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* AI Message Card */}
                  <div className="bg-white border border-[#E5E9F0] rounded-2xl rounded-tl-sm p-4 sm:p-5 text-[#2B3445] text-sm leading-relaxed">
                    {message.isStreaming && !message.text ? (
                      <div className="flex items-center space-x-2 py-1 text-[#5A6578] text-xs">
                        <span>Thinking up the best analogy</span>
                        <span className="flex space-x-1" aria-hidden="true">
                          <span className="w-1.5 h-1.5 bg-[#D90429] rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-1.5 h-1.5 bg-[#141A29] rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-1.5 h-1.5 bg-[#D90429] rounded-full animate-bounce" />
                        </span>
                      </div>
                    ) : (
                      <div
                        className="prose-study break-words"
                        dangerouslySetInnerHTML={renderMarkdown(message.text)}
                      />
                    )}

                    {message.isStreaming && message.text && (
                      <span
                        className="inline-block w-1.5 h-4 bg-[#D90429] ml-1 animate-pulse align-middle rounded-xs"
                        aria-hidden="true"
                      />
                    )}
                  </div>

                  <span className="text-[11px] text-[#64748B] ml-1">
                    {message.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          <div ref={messagesEndRef} />
        </main>

        {/* 3. Bottom Input Area */}
        <footer className="flex-none px-4 sm:px-5 pt-4 pb-3.5 bg-white border-t border-[#E5E9F0] relative z-20">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="relative flex items-center gap-2.5 max-w-3xl mx-auto"
          >
            {/* Input field with Lightbulb icon */}
            <div className="relative flex-1 flex items-center">
              <div className="absolute left-4 text-[#64748B] pointer-events-none">
                <Lightbulb className="w-5 h-5" />
              </div>

              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter a topic to learn..."
                disabled={isLoading}
                className="w-full pl-12 pr-4 py-3.5 bg-[#F5F7FA] hover:bg-[#EFF2F6] focus:bg-white text-[#141A29] text-sm md:text-base placeholder-[#64748B] rounded-2xl border border-[#DCE1EA] focus:border-[#D90429] focus:ring-4 focus:ring-[#D90429]/12 focus:outline-none transition-all duration-150 disabled:opacity-60"
              />
            </div>

            {/* Send or Stop button */}
            {isLoading ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                title="Stop generation"
                className="flex items-center justify-center space-x-1.5 px-4 sm:px-5 py-3.5 bg-[#F5F7FA] hover:bg-[#EAECEF] text-[#141A29] border border-[#141A29]/30 font-semibold text-sm rounded-2xl transition-all duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D90429]/20"
              >
                <Square className="w-3.5 h-3.5 fill-[#D90429] text-[#D90429]" />
                <span className="hidden sm:inline">Stop</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="flex items-center justify-center space-x-1.5 px-5 sm:px-6 py-3.5 bg-[#D90429] hover:bg-[#B80322] active:scale-[0.98] text-white font-semibold text-sm rounded-2xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#D90429]/25 disabled:opacity-50 disabled:hover:bg-[#D90429] disabled:cursor-not-allowed group cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Send</span>
                <Send className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
              </button>
            )}
          </form>

          {/* Centered Helper Hint & Footer Credit */}
          <div className="mt-2.5 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2.5 text-[11px] text-[#64748B] max-w-3xl mx-auto px-1">
            <span>
              Press <strong className="text-[#141A29] font-semibold">Enter ↵</strong> to send
            </span>
            <span className="hidden sm:inline text-[#CBD5E1]" aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <span>Developed by</span>
              <span className="inline-flex items-center font-bold tracking-tight text-[#141A29]">
                BAYMAX
                <span
                  className="inline-block w-1.5 h-1.5 rounded-full bg-[#D90429] ml-0.5 -mt-1.5"
                  aria-hidden="true"
                />
              </span>
            </span>
          </div>
        </footer>

      </div>
    </div>
  );
}
