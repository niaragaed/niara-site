"use client";

import { useState, type FormEvent } from "react";
import { useDict } from "@/context/LanguageContext";

const CONTACT_EMAIL = "niaragaed@gmail.com";

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** The dictionary key of each message, so it follows the language of the page. */
type FormErrors = {
  name?: "nameError";
  email?: "emailError" | "emailInvalid";
  message?: "messageError";
};

export function ContactForm() {
  const dict = useDict();
  const interestOptions = dict.contact.form.interestOptions;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState(0);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    if (!name.trim()) nextErrors.name = "nameError";
    if (!email.trim()) nextErrors.email = "emailError";
    else if (!isValidEmail(email)) nextErrors.email = "emailInvalid";
    if (!message.trim()) nextErrors.message = "messageError";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    // TODO: integrate with a backend/email service (e.g. Resend, Formspree).
    // For now nothing is actually sent: we open the visitor's email client
    // pre-filled, so the form doesn't pretend to send the message itself.
    const subject = encodeURIComponent(dict.contact.form.subjectPrefix(interestOptions[interest], name));
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nType of inquiry: ${interestOptions[interest]}\n\nMessage:\n${message}`,
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-lg border border-border bg-bg-surface p-6"
    >
      <div>
        <label htmlFor="contact-name" className="mb-1 block text-xs text-text-muted">
          {dict.contact.form.nameLabel}
        </label>
        <input
          id="contact-name"
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-md border border-border bg-bg-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue"
        />
        {errors.name && <p className="mt-1 text-xs text-negative">{dict.contact.form[errors.name]}</p>}
      </div>

      <div>
        <label htmlFor="contact-email" className="mb-1 block text-xs text-text-muted">
          {dict.contact.form.emailLabel}
        </label>
        <input
          id="contact-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-md border border-border bg-bg-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue"
        />
        {errors.email && <p className="mt-1 text-xs text-negative">{dict.contact.form[errors.email]}</p>}
      </div>

      <div>
        <label htmlFor="contact-interest" className="mb-1 block text-xs text-text-muted">
          {dict.contact.form.interestLabel}
        </label>
        <select
          id="contact-interest"
          value={interest}
          onChange={(event) => setInterest(Number(event.target.value))}
          className="w-full rounded-md border border-border bg-bg-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue"
        >
          {interestOptions.map((option, index) => (
            <option key={option} value={index}>
              {option}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1 block text-xs text-text-muted">
          {dict.contact.form.messageLabel}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className="w-full rounded-md border border-border bg-bg-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue"
        />
        {errors.message && <p className="mt-1 text-xs text-negative">{dict.contact.form[errors.message]}</p>}
      </div>

      <p className="text-[11px] text-text-muted">
        {dict.contact.form.disclaimer(CONTACT_EMAIL)}
      </p>

      <button
        type="submit"
        className="rounded-md bg-gradient-primary px-4 py-2 text-sm font-semibold text-text-primary"
      >
        {dict.contact.form.submit}
      </button>
    </form>
  );
}
