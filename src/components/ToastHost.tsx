"use client";
import { useEffect, useRef, useState } from "react";

export function notify(message: string) {
  window.dispatchEvent(new CustomEvent("cw:toast", { detail: message }));
}

export function ToastHost() {
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<string>).detail;
      if (!detail) return;
      setMessage(detail);
      setShow(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setShow(false), 2600);
    }
    window.addEventListener("cw:toast", onToast);
    return () => {
      window.removeEventListener("cw:toast", onToast);
      window.clearTimeout(timer.current);
    };
  }, []);

  return <div className={"toast" + (show ? " is-on" : "")} role="status" aria-live="polite">{message}</div>;
}
