"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "@/i18n/navigation";
import { useGroceryCart } from "@/context/GroceryCartContext";
import { LeafIcon } from "@/icons";
import { GROCERY_PRODUCTS } from "@/data/groceryData";
import type { GroceryProduct } from "@/types/grocery";

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
  timestamp: string;
}

// Single Fixed Voice: Elvira (Natural Spain Spanish - Microsoft Edge-TTS)
const FIXED_VOICE = "es-ES-ElviraNeural";
const FIXED_LANG = "es-ES";

const SPANISH_SUGGESTIONS = [
  "Plátanos de Canarias Ecológicos",
  "Manzanas Royal Gala Crujientes",
  "Zanahorias de Huerta Lavadas",
  "Mandarinas Clemenules de Valencia",
  "Plazos de Entrega Exprés y Envío Gratis",
  "Cupón de Descuento FRESH20",
];

const INITIAL_SPANISH_MESSAGE =
  "¡Hola! Te damos la bienvenida a SuperBarrio, tu supermercado de frutas y verduras frescas de la huerta en España. Soy tu asistente virtual por voz. Puedes preguntarme precios, disponibilidad, ofertas activas o plazos de entrega a domicilio.";

export default function GroceryAIVoiceBot() {
  const pathname = usePathname();
  const { totalItems } = useGroceryCart();
  const [isOpen, setIsOpen] = useState(false);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: INITIAL_SPANISH_MESSAGE,
      timestamp: "Ahora",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [hasCookieConsent, setHasCookieConsent] = useState(true);

  // Live product catalog — includes custom products from localStorage
  const [liveProducts, setLiveProducts] =
    useState<GroceryProduct[]>(GROCERY_PRODUCTS);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const currentAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const activeTtsAbortRef = useRef<AbortController | null>(null);
  const autoSendTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const audioUnlockedRef = useRef<boolean>(false);

  // Mobile Web Audio Unlocker (Primes mobile audio policy on first user gesture)
  const unlockAudioContext = useCallback(() => {
    if (audioUnlockedRef.current || typeof window === "undefined") return;
    try {
      const AudioCtx =
        window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        if (ctx.state === "suspended") {
          ctx.resume();
        }
      }
      audioUnlockedRef.current = true;
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const checkConsent = () => {
      try {
        const consent = localStorage.getItem("sb_cookie_consent");
        setHasCookieConsent(!!consent);
      } catch {
        setHasCookieConsent(true);
      }
    };
    checkConsent();
    window.addEventListener("sb_cookie_consent_updated", checkConsent);
    return () =>
      window.removeEventListener("sb_cookie_consent_updated", checkConsent);
  }, []);

  // Load & keep the product catalog in sync (picks up localStorage custom products)
  useEffect(() => {
    function loadProducts() {
      try {
        const raw =
          typeof window !== "undefined"
            ? localStorage.getItem("tailgrocery_custom_products")
            : null;
        const custom: GroceryProduct[] = raw ? JSON.parse(raw) : [];
        const customIds = new Set(custom.map((p) => p.id));
        const merged = [
          ...custom,
          ...GROCERY_PRODUCTS.filter((p) => !customIds.has(p.id)),
        ];
        setLiveProducts(merged);
      } catch {
        setLiveProducts(GROCERY_PRODUCTS);
      }
    }

    loadProducts();

    window.addEventListener("grocery-products-updated", loadProducts);
    return () =>
      window.removeEventListener("grocery-products-updated", loadProducts);
  }, []);

  // Auto-scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Clean and stop any active audio playback and pending TTS requests
  const stopAllAudio = useCallback(() => {
    if (activeTtsAbortRef.current) {
      activeTtsAbortRef.current.abort();
      activeTtsAbortRef.current = null;
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = "";
      currentAudioRef.current = null;
    }
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAllAudio();
      if (autoSendTimeoutRef.current) {
        clearTimeout(autoSendTimeoutRef.current);
      }
    };
  }, [stopAllAudio]);

  // Initialize Speech Recognition in Spanish (es-ES)
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasSpeechRec =
        "webkitSpeechRecognition" in window || "SpeechRecognition" in window;

      if (hasSpeechRec) {
        const SpeechRec =
          (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition;
        const rec = new SpeechRec();
        rec.continuous = false;
        rec.interimResults = true;
        rec.lang = FIXED_LANG;

        rec.onstart = () => {
          setIsListening(true);
        };

        rec.onend = () => {
          setIsListening(false);
        };

        rec.onerror = (err: any) => {
          console.warn("Speech recognition error:", err);
          setIsListening(false);
        };

        rec.onresult = (event: any) => {
          let liveTranscript = "";
          let isFinal = false;

          for (let i = 0; i < event.results.length; ++i) {
            liveTranscript += event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              isFinal = true;
            }
          }

          if (liveTranscript) {
            setInputValue(liveTranscript);
          }

          if (isFinal && liveTranscript.trim()) {
            const finalQuery = liveTranscript.trim();
            if (autoSendTimeoutRef.current) {
              clearTimeout(autoSendTimeoutRef.current);
            }
            autoSendTimeoutRef.current = setTimeout(() => {
              handleSendMessage(finalQuery);
            }, 750);
          }
        };

        recognitionRef.current = rec;
      }
    }
  }, []);

  // Fallback to browser SpeechSynthesis (Client-side)
  const fallbackWebSpeech = useCallback(
    (text: string) => {
      if (
        !voiceEnabled ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        setIsSpeaking(false);
        return;
      }
      window.speechSynthesis.cancel();
      const clean = text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/[_#`~>•]/g, "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
        .replace(/(\d+)[,.](\d{2})\s*€/g, "$1 euros con $2 céntimos")
        .replace(/(\d+)\s*€/g, "$1 euros")
        .trim();

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = FIXED_LANG;
      utterance.rate = 1.0;
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [voiceEnabled],
  );

  // High Quality Free Microsoft Edge-TTS Audio Playback (Single Natural Voice: Elvira)
  const speakText = useCallback(
    async (text: string) => {
      if (!voiceEnabled || typeof window === "undefined") {
        return;
      }

      // 1. Instantly stop any previous speech & abort any in-flight TTS fetch
      stopAllAudio();
      unlockAudioContext();

      const clean = text
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/\*(.*?)\*/g, "$1")
        .replace(/[_#`~>•]/g, "")
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
        .replace(/(\d+)[,.](\d{2})\s*€/g, "$1 euros con $2 céntimos")
        .replace(/(\d+)\s*€/g, "$1 euros")
        .trim();

      const abortController = new AbortController();
      activeTtsAbortRef.current = abortController;

      try {
        setIsSpeaking(true);
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: abortController.signal,
          body: JSON.stringify({
            text: clean,
            voice: FIXED_VOICE,
            lang: FIXED_LANG,
          }),
        });

        if (!res.ok) {
          throw new Error("Edge-TTS endpoint returned an error");
        }

        const blob = await res.blob();

        // Check if aborted while downloading
        if (abortController.signal.aborted) {
          return;
        }

        const audioUrl = URL.createObjectURL(blob);
        audioUrlRef.current = audioUrl;

        const audio = new Audio(audioUrl);
        currentAudioRef.current = audio;

        audio.onplay = () => setIsSpeaking(true);
        audio.onended = () => {
          setIsSpeaking(false);
          if (audioUrlRef.current) {
            URL.revokeObjectURL(audioUrlRef.current);
            audioUrlRef.current = null;
          }
        };
        audio.onerror = () => {
          setIsSpeaking(false);
          fallbackWebSpeech(clean);
        };

        await audio.play();
      } catch (err: any) {
        if (err.name === "AbortError") {
          return; // Intentionally aborted for next message
        }
        console.warn("[Edge-TTS audio playback error, falling back]:", err);
        fallbackWebSpeech(clean);
      }
    },
    [voiceEnabled, fallbackWebSpeech, stopAllAudio, unlockAudioContext],
  );

  // Welcome speech trigger
  const playWelcomeSpeech = useCallback(() => {
    if (!voiceEnabled || typeof window === "undefined") return;
    speakText(INITIAL_SPANISH_MESSAGE);
  }, [voiceEnabled, speakText]);

  // Toggle voice mute
  const toggleVoice = () => {
    if (isSpeaking) {
      stopAllAudio();
    }
    setVoiceEnabled(!voiceEnabled);
  };

  // Toggle speech recognition (mic)
  const toggleListening = () => {
    unlockAudioContext();
    if (!recognitionRef.current) {
      alert(
        "El reconocimiento de voz está disponible en Google Chrome y Microsoft Edge.",
      );
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      if (isSpeaking) {
        stopAllAudio();
      }
      try {
        recognitionRef.current.start();
      } catch {
        recognitionRef.current.stop();
      }
    }
  };

  // Send message to API
  const handleSendMessage = async (textToSend?: string) => {
    unlockAudioContext();
    if (autoSendTimeoutRef.current) {
      clearTimeout(autoSendTimeoutRef.current);
      autoSendTimeoutRef.current = null;
    }
    const query = (textToSend || inputValue).trim();
    if (!query || isLoading) return;

    // Immediately stop any previous audio or in-flight TTS
    stopAllAudio();

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: query,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsLoading(true);

    try {
      const historyContext = messages
        .filter((m) => m.id !== "welcome-1")
        .slice(-8)
        .map((m) => ({
          role: m.sender === "user" ? "user" : "model",
          text: m.text,
        }));

      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: query,
          history: historyContext,
          language: FIXED_LANG,
          products: liveProducts.map((p) => ({
            id: p.id,
            name: p.name,
            nameEn: p.nameEn,
            category: p.category,
            price: p.price,
            originalPrice: p.originalPrice,
            unit: p.unit,
            unitEn: p.unitEn,
            inStock: p.inStock,
            badge: p.badge,
            badgeEn: p.badgeEn,
            description: p.description,
            descriptionEn: p.descriptionEn,
            rating: p.rating,
            reviewsCount: p.reviewsCount,
            emoji: p.emoji,
          })),
        }),
      });

      const data = await response.json();
      const answer =
        data?.answer ||
        "¡Por supuesto! En SuperBarrio disponemos de una excelente selección de frutas y verduras frescas de huerta con reparto rápido en 25 minutos. ¿Deseas consultar algún producto o precio en particular?";

      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: answer,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, botMsg]);
      speakText(answer);
    } catch {
      const errorMsg: Message = {
        id: `bot-err-${Date.now()}`,
        sender: "bot",
        text: "Lo sentimos, no hemos podido conectar en este momento. Por favor, inténtalo de nuevo.",
        timestamp: "Ahora",
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  // Allow triggering AI assistant from Header / mobile menu on small screens
  useEffect(() => {
    const handleOpenAI = () => {
      unlockAudioContext();
      setIsOpen(true);
      if (voiceEnabled) {
        playWelcomeSpeech();
      }
    };
    window.addEventListener("open-ai-assistant", handleOpenAI);
    return () => window.removeEventListener("open-ai-assistant", handleOpenAI);
  }, [voiceEnabled, unlockAudioContext, playWelcomeSpeech]);

  // Hide on checkout / order success to avoid distraction
  if (pathname.includes("/checkout") || pathname.includes("/order-success")) {
    return null;
  }

  return (
    <>
      {!isOpen && hasCookieConsent && (
        <div className="fixed bottom-5 end-5 z-40 hidden md:block">
          <button
            type="button"
            onClick={() => {
              unlockAudioContext();
              setIsOpen(true);
              if (voiceEnabled) {
                playWelcomeSpeech();
              }
            }}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#E5E9ED] bg-white text-[#2C6E40] hover:border-[#2C6E40] dark:border-gray-700 dark:bg-gray-900 dark:text-emerald-400 select-none"
            aria-label="Abrir Asistente por Voz de SuperBarrio"
            title="SuperBarrio AI"
          >
            <LeafIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="ai-assistant-dialog"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 sm:inset-x-auto sm:bottom-6 sm:end-6 z-50 flex w-full sm:w-[400px] max-h-[90vh] h-[560px] flex-col rounded-t-xl sm:rounded-xl border border-[#E5E9ED] bg-white shadow-2xl text-[#1B281E] will-change-transform dark:border-gray-800 dark:bg-gray-900 dark:text-white overflow-hidden"
          >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E5E9ED] bg-[#F8FAF9] px-4 py-3 dark:border-gray-800 dark:bg-gray-800/60">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2C6E40] text-white">
                <LeafIcon className="h-4.5 w-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xs font-bold text-[#1B281E] dark:text-white uppercase">
                    SuperBarrio AI
                  </h3>
                  <span className="rounded bg-[#DCE6DC] px-1.5 py-0.5 text-[10px] font-medium text-[#215431] dark:bg-emerald-950 dark:text-emerald-300">
                    {isSpeaking
                      ? "Hablando"
                      : isListening
                      ? "Escuchando"
                      : "En línea"}
                  </span>
                </div>
                <p className="text-[11px] text-[#6B7280] dark:text-gray-400">
                  Asistente inteligente · Supermercado
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleVoice}
                title={voiceEnabled ? "Silenciar voz" : "Activar voz"}
                className={`flex h-8 w-8 items-center justify-center rounded-lg border ${
                  voiceEnabled
                    ? "border-[#2C6E40] bg-[#DCE6DC] text-[#2C6E40]"
                    : "border-[#E5E9ED] bg-white text-[#6B7280] dark:border-gray-700 dark:bg-gray-800"
                }`}
              >
                {voiceEnabled ? (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M11 5L6 9H2v6h4l5 4V5z" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15zM17 14l4-4m0 0l-4-4m4 4H13" />
                  </svg>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  if (isListening && recognitionRef.current) {
                    recognitionRef.current.stop();
                  }
                  setIsOpen(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E9ED] bg-white text-xs text-[#6B7280] hover:text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                title="Cerrar asistente"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start gap-2 ${
                  msg.sender === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {msg.sender === "bot" && (
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#DCE6DC] text-[#2C6E40]">
                    <LeafIcon className="h-3.5 w-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-start ${
                    msg.sender === "user"
                      ? "bg-[#2C6E40] text-white"
                      : "border border-[#E5E9ED] bg-[#F8FAF9] text-[#1B281E] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-xs sm:text-[13px] leading-relaxed">
                    {msg.text}
                  </p>
                  <span className="mt-1 block text-[10px] opacity-65 text-end">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {messages.length <= 2 && (
              <div className="pt-2">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-[#6B7280]">
                  Sugerencias Rápidas
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {SPANISH_SUGGESTIONS.map((suggestion, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSendMessage(suggestion)}
                      className="rounded-lg border border-[#E5E9ED] bg-white px-2.5 py-1.5 text-[11px] text-[#1B281E] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 text-start"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {isLoading && (
              <div className="text-xs text-[#6B7280] dark:text-gray-400">
                Escribiendo respuesta...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-[#E5E9ED] bg-white p-3 dark:border-gray-800 dark:bg-gray-900">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleListening}
                title={isListening ? "Detener micrófono" : "Hablar por micrófono"}
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  isListening
                    ? "border-[#DC2626] bg-[#DC2626] text-white"
                    : "border-[#E5E9ED] bg-white text-[#6B7280] hover:border-[#2C6E40] hover:text-[#2C6E40] dark:border-gray-700 dark:bg-gray-800"
                }`}
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
                  <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
                </svg>
              </button>

              <input
                type="text"
                value={inputValue}
                onChange={(e) => {
                  if (autoSendTimeoutRef.current) {
                    clearTimeout(autoSendTimeoutRef.current);
                    autoSendTimeoutRef.current = null;
                  }
                  setInputValue(e.target.value);
                }}
                placeholder={
                  isListening
                    ? "Escuchando..."
                    : "Pregunta por frutas, verduras, ofertas..."
                }
                className="h-9 flex-1 rounded-lg border border-[#E5E9ED] bg-[#F8FAF9] px-3 text-xs text-[#1B281E] placeholder-[#94A3B8] focus:border-[#2C6E40] focus:bg-white focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />

              <button
                type="submit"
                disabled={!inputValue.trim() || isLoading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2C6E40] hover:bg-[#215431] text-white disabled:opacity-40"
                title="Enviar"
              >
                <svg className="h-4 w-4 rotate-45 -mt-0.5 -ms-0.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                </svg>
              </button>
            </form>
          </div>
        </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
