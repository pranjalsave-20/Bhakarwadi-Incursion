"use client";
import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useId, useState } from "react";

export function PasswordField({ name, label, fresh }: { name: string; label: string; fresh?: boolean }) {
  const [shown, setShown] = useState(false);
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <span className="secret">
        <input id={id} name={name} type={shown ? "text" : "password"} required minLength={fresh ? 10 : undefined} maxLength={200} autoComplete={fresh ? "new-password" : "current-password"} aria-describedby={fresh ? `${id}-h` : undefined} />
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"}>{shown ? <EyeSlash size={21} /> : <Eye size={21} />}</button>
      </span>
      {fresh && <small id={`${id}-h`}>At least 10 characters.</small>}
    </div>
  );
}
