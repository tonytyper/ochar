"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { answer, QUICK, type Reply } from "@/lib/chat";
import type { Product } from "@/lib/products";
import { KEYS, useStored } from "@/lib/storage";
import { Close } from "./icons";

interface Message {
  from: "you" | "us";
  text: string;
  links?: Reply["links"];
}

const GREETING: Message = {
  from: "us",
  text: "Hi! I can answer questions about our soaps, shipping and orders. Pick a topic or type a question.",
};

// the chat bubble in the corner. scripted answers from lib/chat, all in the
// browser: nothing typed here is sent or saved anywhere
export default function ChatAssistant({ products, clubOpen }: { products: Product[]; clubOpen: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // sits above the cookie notice on a phone while that's showing
  const noticeShowing = useStored(KEYS.notice) === null;

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);

  function ask(question: string) {
    const text = question.trim();
    if (!text) return;
    const reply = answer(text, { products, clubOpen });
    setMessages((current) => [...current, { from: "you", text }, { from: "us", ...reply }]);
    setDraft("");
  }

  return (
    <div className={`fixed right-3 z-30 sm:right-5 ${noticeShowing ? "bottom-44 sm:bottom-5" : "bottom-3 sm:bottom-5"}`}>
      {open ? (
        <div
          role="dialog"
          aria-label="Questions"
          onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
          className="flex h-[min(34rem,calc(100dvh-6rem))] w-[min(23rem,calc(100vw-1.5rem))] origin-bottom-right animate-pop flex-col border border-line bg-background shadow-[0_24px_50px_-20px_rgb(43_31_27/0.5)]"
        >
          <div className="flex items-center justify-between border-b border-line bg-primary px-4 py-3 text-parchment-50">
            <div>
              <p className="font-display text-[1.25rem] leading-none">Questions?</p>
              <p className="mt-1 text-[0.8rem] text-pomegranate-100">Automatic answers from our website</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close questions"
              className="-mr-1 grid size-10 place-items-center transition-colors hover:text-apricot-200"
            >
              <Close className="size-5" />
            </button>
          </div>

          <div ref={list} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto p-4">
            {messages.map((message, i) => (
              <div key={i} className={message.from === "you" ? "flex justify-end" : ""}>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 text-[0.98rem] leading-snug ${
                    message.from === "you" ? "bg-primary text-parchment-50" : "border border-line bg-surface text-ink"
                  }`}
                >
                  <p>{message.text}</p>
                  {message.links && message.links.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {message.links.map((link) => (
                        <Link
                          key={link.href + link.label}
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className="link text-primary"
                        >
                          {link.label}
                        </Link>
                      ))}
                    </p>
                  )}
                </div>
              </div>
            ))}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {QUICK.map((quick) => (
                  <button
                    key={quick.label}
                    type="button"
                    onClick={() => ask(quick.question)}
                    className="border border-line-strong bg-surface px-3 py-1.5 text-[0.9rem] text-ink-soft transition-colors hover:border-primary hover:text-primary"
                  >
                    {quick.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              ask(draft);
            }}
            className="flex border-t border-line"
          >
            <label className="flex-1">
              <span className="sr-only">Your question</span>
              <input
                ref={input}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={300}
                placeholder="Type a question"
                className="block w-full bg-surface px-4 py-3 text-[1rem] placeholder:text-muted/70"
              />
            </label>
            <button type="submit" className="bg-primary px-4 text-[0.8rem] uppercase tracking-[0.14em] text-parchment-50 transition-colors hover:bg-primary-hover">
              Ask
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex animate-pop items-center gap-2 rounded-full bg-primary px-5 py-3 text-[0.82rem] uppercase tracking-[0.14em] text-parchment-50 shadow-[0_14px_30px_-12px_rgb(43_31_27/0.6)] transition-colors hover:bg-primary-hover"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-5" aria-hidden="true">
            <path d="M4 5.5h16v10H9l-5 4v-14Z" strokeLinejoin="round" />
          </svg>
          Questions?
        </button>
      )}
    </div>
  );
}
