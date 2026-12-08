"use client";

import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { getDictionary, type Locale } from "@/lib/i18n";
import { validateEnquiry, type EnquiryErrors, type EnquiryField, type EnquiryInput, type EnquiryKind } from "@/lib/enquiry";
import { CONTACT } from "@/lib/site";

type Status = "idle" | "sending" | "done" | "handoff";

const ENQUIRY_ENDPOINT = process.env.NEXT_PUBLIC_ENQUIRY_ENDPOINT;

const FIELD_ORDER: EnquiryField[] = ["audience", "age", "stage", "year", "parentName", "studentName", "channel", "phone", "email", "message", "consent"];
const STEP1_FIELDS: EnquiryField[] = ["audience", "age", "stage", "year"];

function Field({
  htmlFor,
  label,
  error,
  errorId,
  children,
}: {
  htmlFor: string;
  label: string;
  error?: string;
  errorId: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={htmlFor} className="field-label">
        {label}
      </label>
      {children}
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

function Choices({
  hideLegend = false,
  legend,
  name,
  options,
  value,
  onChange,
  error,
  errorId,
}: {
  legend: string;
  hideLegend?: boolean;
  name: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  errorId: string;
}) {
  return (
    <fieldset className="field" aria-describedby={error ? errorId : undefined}>
      <legend className={hideLegend ? "sr-only" : "field-label"}>{legend}</legend>
      <div className="choice-group" role="radiogroup">
        {options.map((option) => (
          <label className="choice" key={option.value}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/**
 * Two-step enquiry: (1) who is applying — audience, age, goal; (2) how to reach the family.
 * An open-day request skips step 1. This is the opening of the full screening questionnaire.
 */
export default function EnquiryForm({
  lang,
  kind,
  submitLabel,
}: {
  lang: Locale;
  kind: EnquiryKind;
  submitLabel: string;
}) {
  const t = getDictionary(lang).form;
  const uid = useId();
  const twoStep = kind === "consultation";
  const [status, setStatus] = useState<Status>("idle");
  const [step, setStep] = useState<1 | 2>(twoStep ? 1 : 2);
  const [errors, setErrors] = useState<EnquiryErrors>({});
  const [audience, setAudience] = useState("");
  const [age, setAge] = useState("");
  const [stage, setStage] = useState("");
  const [year, setYear] = useState("");
  const [channel, setChannel] = useState("");
  const [mailtoHref, setMailtoHref] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const titleRef = useRef<HTMLParagraphElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const id = (name: string) => `${uid}-${name}`;
  const errorId = (name: EnquiryField) => id(`${name}-error`);
  const describedBy = (name: EnquiryField) => (errors[name] ? errorId(name) : undefined);

  const stageOptions =
    audience === "self" ? t.stageSelfOptions : audience === "child" ? t.stageChildOptions : [];

  const focusFirstError = (errs: EnquiryErrors) => {
    const first = FIELD_ORDER.find((field) => errs[field]);
    if (!first) return;
    const form = formRef.current;
    const target =
      form?.querySelector<HTMLElement>(`[name="${first}"]:not([type="radio"])`) ??
      form?.querySelector<HTMLElement>(`input[name="${first}"]`);
    target?.focus();
  };

  function readPayload() {
    const fd = new FormData(formRef.current ?? undefined);
    return {
      kind,
      audience,
      age: audience === "child" ? age : "",
      stage,
      year,
      parentName: String(fd.get("parentName") ?? ""),
      studentName: audience === "child" ? String(fd.get("studentName") ?? "") : "",
      channel,
      phone: String(fd.get("phone") ?? ""),
      email: String(fd.get("email") ?? ""),
      message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on",
      company: String(fd.get("company") ?? ""),
    };
  }

  function labelFor(options: ReadonlyArray<{ value: string; label: string }>, value: string) {
    return options.find((option) => option.value === value)?.label ?? value;
  }

  function enquiryText(data: EnquiryInput) {
    const labels =
      lang === "ru"
        ? {
            type: "Тип заявки",
            consultation: "Консультация",
            openDay: "День открытых дверей",
            audience: "Кто поступает",
            age: "Возраст ученика",
            stage: "Интересует",
            year: "Год поступления",
            name: "Имя родителя/клиента",
            student: "Имя и фамилия студента",
            channel: "Предпочтительная связь",
            phone: "WhatsApp или Telegram",
            email: "Email",
            message: "Подробнее о запросе",
          }
        : {
            type: "Enquiry type",
            consultation: "Consultation",
            openDay: "Open day",
            audience: "Who is applying",
            age: "Student age",
            stage: "Interested in",
            year: "Planned start year",
            name: "Parent/client name",
            student: "Student name",
            channel: "Preferred contact",
            phone: "WhatsApp or Telegram",
            email: "Email",
            message: "More about the enquiry",
          };
    const rows = [
      [labels.type, data.kind === "open_day" ? labels.openDay : labels.consultation],
      [labels.audience, labelFor(t.audienceOptions, data.audience)],
      [labels.age, data.age],
      [labels.stage, labelFor([...t.stageChildOptions, ...t.stageSelfOptions], data.stage)],
      [labels.year, data.year],
      [labels.name, data.parentName],
      [labels.student, data.studentName],
      [labels.channel, labelFor(t.channelOptions, data.channel)],
      [labels.phone, data.phone],
      [labels.email, data.email],
      [labels.message, data.message],
    ];
    return rows.filter(([, value]) => value).map(([label, value]) => `${label}: ${value}`).join("\n");
  }

  function mailtoFor(data: EnquiryInput) {
    const subject = lang === "ru" ? "Заявка с сайта ALBION" : "ALBION website enquiry";
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(enquiryText(data))}`;
  }

  function finish(status: Status) {
    formRef.current?.reset();
    setAudience("");
    setAge("");
    setStage("");
    setYear("");
    setChannel("");
    setStep(twoStep ? 1 : 2);
    setStatus(status);
    requestAnimationFrame(() => successRef.current?.focus());
  }

  function goToStep2() {
    const check = validateEnquiry({ ...readPayload(), parentName: "xx", studentName: "xx", channel: "email", phone: "+44 700", email: "a@b.co", consent: true }, t.errors);
    const stepErrors: EnquiryErrors = {};
    for (const field of STEP1_FIELDS) if (check.errors[field]) stepErrors[field] = check.errors[field];
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      focusFirstError(stepErrors);
      return;
    }
    setErrors({});
    setStep(2);
    requestAnimationFrame(() => titleRef.current?.focus());
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step === 1) {
      goToStep2();
      return;
    }
    const payload = readPayload();

    const check = validateEnquiry(payload, t.errors);
    if (!check.data && !check.spam) {
      // If something from step 1 is missing, send the user back to it.
      if (twoStep && STEP1_FIELDS.some((field) => check.errors[field])) {
        setErrors(check.errors);
        setStep(1);
        requestAnimationFrame(() => focusFirstError(check.errors));
        return;
      }
      setErrors(check.errors);
      focusFirstError(check.errors);
      return;
    }

    if (!check.data) return;

    setErrors({});
    setStatus("sending");
    try {
      if (check.spam) {
        // Honeypot submissions are acknowledged but never leave the browser.
        finish("done");
        return;
      }

      if (ENQUIRY_ENDPOINT) {
        const response = await fetch(ENQUIRY_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            // Маппинг на модель form-сервиса (VPS): name/email/phone/student_name/student_age/message/consent/lang/page + honeypot website.
            // Структурированные поля (этап, год, канал) вкладываем в message готовым текстом — в письме читается всё.
            name: check.data.parentName,
            email: check.data.email,
            phone: check.data.phone,
            student_name: check.data.studentName,
            student_age: check.data.age,
            message: enquiryText(check.data),
            consent: check.data.consent,
            website: "",  // honeypot отсекается на клиенте до отправки
            lang,
            page: window.location.pathname,
          }),
        });
        if (!response.ok) throw new Error(`Enquiry endpoint returned ${response.status}`);
        // GA4 conversion — только реально успешная отправка (не honeypot, не mailto-handoff).
        // Никаких персональных данных полей: только имя формы и локаль страницы.
        try {
          const consented = localStorage.getItem("albion-consent") === "accepted";
          const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
          if (consented && typeof gtag === "function") {
            gtag("event", "generate_lead", {
              form_name: kind === "open_day" ? "open_day" : "consultation",
              page_locale: lang,
            });
          }
        } catch {
          /* аналитика не должна влиять на форму */
        }
        finish("done");
        return;
      }

      // Static-hosting fallback: hand the completed enquiry to the visitor's email client
      // instead of pretending that a non-existent backend received it.
      const href = mailtoFor(check.data);
      setMailtoHref(href);
      finish("handoff");
      window.setTimeout(() => {
        window.location.href = href;
      }, 50);
    } catch {
      const href = mailtoFor(check.data);
      setMailtoHref(href);
      finish("handoff");
    }
  }

  if (status === "done" || status === "handoff") {
    const handoff = status === "handoff";
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="py-4">
        <span aria-hidden="true" className="block h-px w-14 bg-brass" />
        <p className="mt-6 font-display text-[clamp(1.8rem,1.3rem+1.4vw,2.6rem)] leading-[1.1] font-light">
          {handoff ? t.handoffTitle : kind === "open_day" ? t.successTitleOpenDay : t.successTitle}
        </p>
        <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.7] text-ink-2/80">
          {handoff ? t.handoffBody : kind === "open_day" ? t.successBodyOpenDay : t.successBody}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          {handoff && mailtoHref && (
            <a href={mailtoHref} className="btn btn-brass">
              {t.handoffCta}
            </a>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => setStatus("idle")}>
            {t.another}
          </button>
        </div>
      </div>
    );
  }



  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={onSubmit}
      className="grid gap-7"
      aria-describedby={errors.form ? id("form-error") : undefined}
    >
      {twoStep && (
        <div className="flex items-baseline justify-between gap-4 border-b border-ink-2/15 pb-5">
          <p ref={titleRef} tabIndex={-1} className="font-display text-[clamp(1.5rem,1.2rem+1vw,2rem)] leading-[1.1] font-light outline-none">
            {step === 1 ? t.step1.title : t.step2.title}
          </p>
          <p className="text-[12px] font-semibold tracking-[0.16em] text-ink-2/60 uppercase" aria-live="polite">
            {step === 1 ? t.step1.kicker : t.step2.kicker}
          </p>
        </div>
      )}

      {step === 1 && twoStep && (
        <>
          <Choices
            legend={t.audienceLegend}
            hideLegend
            name="audience"
            options={t.audienceOptions}
            value={audience}
            onChange={(value) => {
              setAudience(value);
              if (value !== "child") setAge("");
              setStage("");
            }}
            error={errors.audience}
            errorId={errorId("audience")}
          />

          {audience === "child" && (
            <Choices
              legend={t.ageLegend}
              name="age"
              options={t.ageOptions.map((option) => ({ value: option, label: option }))}
              value={age}
              onChange={setAge}
              error={errors.age}
              errorId={errorId("age")}
            />
          )}

          {audience && (
            <Choices
              legend={t.stage}
              name="stage"
              options={stageOptions}
              value={stage}
              onChange={setStage}
              error={errors.stage}
              errorId={errorId("stage")}
            />
          )}

          {audience && (
            <Field htmlFor={id("year")} label={t.year} error={errors.year} errorId={errorId("year")}>
              <input
                id={id("year")}
                name="year"
                inputMode="numeric"
                maxLength={20}
                className="field-control"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                aria-invalid={Boolean(errors.year)}
                aria-describedby={describedBy("year")}
              />
            </Field>
          )}

          <div>
            <button type="submit" className="btn btn-brass">
              {t.next}
            </button>
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <Field htmlFor={id("parentName")} label={t.name} error={errors.parentName} errorId={errorId("parentName")}>
            <input
              id={id("parentName")}
              name="parentName"
              autoComplete="name"
              required
              className="field-control"
              aria-invalid={Boolean(errors.parentName)}
              aria-describedby={describedBy("parentName")}
            />
          </Field>

          {audience === "child" && (
            <Field htmlFor={id("studentName")} label={t.studentName} error={errors.studentName} errorId={errorId("studentName")}>
              <input
                id={id("studentName")}
                name="studentName"
                className="field-control"
                aria-invalid={Boolean(errors.studentName)}
                aria-describedby={describedBy("studentName")}
              />
            </Field>
          )}

          <div className="grid gap-6 sm:grid-cols-2">
            <Field
              htmlFor={id("email")}
              label={t.email}
              error={errors.email}
              errorId={errorId("email")}
            >
              <input
                id={id("email")}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                className="field-control"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={describedBy("email")}
              />
            </Field>
            <Field
              htmlFor={id("phone")}
              label={t.phone}
              error={errors.phone}
              errorId={errorId("phone")}
            >
              <input
                id={id("phone")}
                name="phone"
                type="text"
                inputMode="text"
                autoComplete="tel"
                className="field-control"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={describedBy("phone")}
              />
            </Field>
          </div>

          <Choices
            legend={t.channelLegend}
            name="channel"
            options={t.channelOptions}
            value={channel}
            onChange={setChannel}
            error={errors.channel}
            errorId={errorId("channel")}
          />

          <Field
            htmlFor={id("message")}
            label={kind === "open_day" ? t.messageOpenDay : t.messageConsultation}
            error={errors.message}
            errorId={errorId("message")}
          >
            <textarea
              id={id("message")}
              name="message"
              rows={3}
              maxLength={2000}
              className="field-control"
              aria-describedby={describedBy("message")}
            />
          </Field>

          {/* Honeypot for bots */}
          <div aria-hidden="true" className="hidden">
            <label>
              {t.company}
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          <div>
            <label className="check" htmlFor={id("consent")}>
              <input
                id={id("consent")}
                type="checkbox"
                name="consent"
                aria-invalid={Boolean(errors.consent)}
                aria-describedby={describedBy("consent")}
              />
              <span>
                {t.consentPre}{" "}
                <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${lang === "ru" ? "/ru/privacy/" : "/privacy/"}`} className="link-hair link-hair-soft underline">
                  {t.consentLinkText}
                </a>
              </span>
            </label>
            {errors.consent && (
              <p id={errorId("consent")} className="field-error mt-2">
                {errors.consent}
              </p>
            )}
          </div>

          {errors.form && (
            <p id={id("form-error")} role="alert" className="field-error">
              {errors.form}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="submit" className="btn btn-brass" disabled={status === "sending"}>
              {status === "sending" ? t.sending : submitLabel}
            </button>
            {twoStep && (
              <button
                type="button"
                className="link-hair link-hair-soft text-[15px]"
                onClick={() => {
                  setErrors({});
                  setStep(1);
                }}
              >
                {t.back}
              </button>
            )}
            <p className="text-[13px] text-ink-2/70" aria-live="polite">
              {status === "sending" ? t.sendingNote : t.requiredNote}
            </p>
          </div>
        </>
      )}
    </form>
  );
}
