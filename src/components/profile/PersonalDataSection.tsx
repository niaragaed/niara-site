"use client";

import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { AlertTriangle, Pencil, ShieldAlert, TrendingUp } from "lucide-react";
import { AvatarUpload } from "./AvatarUpload";
import { CountrySelect } from "./CountrySelect";
import { Flag } from "@/components/ui/Flag";
import { useInvestorProfile } from "@/context/InvestorProfileContext";
import { useDict } from "@/context/LanguageContext";
import type { Dictionary } from "@/lib/i18n/en";
import { getCountryConfig, getCountryName } from "@/lib/countries";
import { lookup } from "@/lib/i18n/lookup";
import {
  getDocumentRule,
  maskData,
  validaData,
  validaEmail,
} from "@/lib/validators";

type FormData = {
  pais: string;
  nomeCompleto: string;
  documento: string;
  dataNascimento: string;
  email: string;
  telefone: string;
  cep: string;
  logradouro: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
};

type Copy = Dictionary["profile"]["personalData"];
/** The message of each wrong field, in whatever language the page is when it is shown. */
type FormErrors = Partial<Record<keyof FormData, (t: Copy) => string>>;

const EMPTY_FORM: FormData = {
  pais: "",
  nomeCompleto: "",
  documento: "",
  dataNascimento: "",
  email: "",
  telefone: "",
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  estado: "",
};

const getDocumentText = (t: Copy, countryCode: string) => (Object.hasOwn(t.documents, countryCode) ? t.documents[countryCode as keyof Copy["documents"]] : t.genericDocument);
const getPostalLabel = (t: Copy, countryCode: string) => lookup(t.postalLabels, countryCode) ?? t.postalLabelDefault;
const getRegionLabel = (t: Copy, countryCode: string) => (countryCode === "BR" ? t.regionLabelBR : t.regionLabelDefault);

function validate(data: FormData): FormErrors {
  const errors: FormErrors = {};
  const config = getCountryConfig(data.pais);
  const documentRule = getDocumentRule(data.pais);

  if (!data.pais) errors.pais = (t) => t.errors.country;
  if (!data.nomeCompleto.trim()) errors.nomeCompleto = (t) => t.errors.fullName;
  if (!documentRule.valida(data.documento)) errors.documento = (t) => t.errors.document(getDocumentText(t, data.pais).label);
  if (!validaData(data.dataNascimento, config.dateFormat)) errors.dataNascimento = (t) => t.errors.dob;
  if (!validaEmail(data.email)) errors.email = (t) => t.errors.email;
  if (!config.phone.valida(data.telefone)) errors.telefone = (t) => t.errors.phone;
  if (config.postalValida && !config.postalValida(data.cep)) {
    errors.cep = (t) => t.errors.postalCode(getPostalLabel(t, data.pais));
  }
  if (!data.logradouro.trim()) errors.logradouro = (t) => t.errors.street;
  if (!data.numero.trim()) errors.numero = (t) => t.errors.number;
  if (!data.bairro.trim()) errors.bairro = (t) => t.errors.neighborhood;
  if (!data.cidade.trim()) errors.cidade = (t) => t.errors.city;
  if (!data.estado.trim()) errors.estado = (t) => t.errors.region(getRegionLabel(t, data.pais));
  return errors;
}

export function PersonalDataSection() {
  const dict = useDict();
  const copy = dict.profile.personalData;
  const display = (value: string) => value.trim() || copy.notInformed;
  // CPF (or each country's equivalent), date of birth and address are
  // sensitive data (LGPD) and, since the site has no backend yet, they live
  // only in this component state: never in localStorage, cookies or any other
  // persistent storage. The other fields follow the same rule for
  // simplicity, since nothing here is actually saved anywhere.
  // TODO: when a backend is added: LGPD consent, encryption in transit and
  // at rest, a privacy policy and a legal basis for collecting identity
  // documents.
  const [saved, setSaved] = useState<FormData>(EMPTY_FORM);
  const [draft, setDraft] = useState<FormData>(EMPTY_FORM);
  const [mode, setMode] = useState<"view" | "edit">("edit");
  const [fieldErrors, setErrors] = useState<FormErrors>({});
  const [justSaved, setJustSaved] = useState(false);
  const { result: investorResult, hydrated: investorHydrated } = useInvestorProfile();

  const countryConfig = getCountryConfig(draft.pais);
  const documentRule = getDocumentRule(draft.pais);
  const documentText = getDocumentText(copy, draft.pais);
  const postalLabel = getPostalLabel(copy, draft.pais);
  const regionLabel = getRegionLabel(copy, draft.pais);

  const errors = Object.fromEntries(
    Object.entries(fieldErrors).map(([field, message]) => [field, message?.(copy)]),
  ) as Partial<Record<keyof FormData, string>>;

  const savedDocumentText = getDocumentText(copy, saved.pais);
  const savedPostalLabel = getPostalLabel(copy, saved.pais);

  function startEdit() {
    setDraft(saved);
    setErrors({});
    setJustSaved(false);
    setMode("edit");
  }

  function cancelEdit() {
    setErrors({});
    setMode("view");
  }

  function handleCountryChange(code: string) {
    // changing the country clears the document and its error: a valid CPF
    // must not stay filled in a field that just became an SSN
    setDraft((current) => ({ ...current, pais: code, documento: "" }));
    setErrors((current) => ({ ...current, pais: undefined, documento: undefined }));
  }

  function handleFieldChange(field: keyof FormData) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const raw = event.target.value;
      let masked = raw;
      if (field === "documento") masked = documentRule.mask ? documentRule.mask(raw) : raw;
      else if (field === "dataNascimento") masked = maskData(raw, countryConfig.dateFormat);
      else if (field === "telefone") masked = countryConfig.phone.mask(raw);
      else if (field === "cep") masked = countryConfig.postalMask ? countryConfig.postalMask(raw) : raw;
      setDraft((current) => ({ ...current, [field]: masked }));
    };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validate(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaved(draft);
    setJustSaved(true);
    setMode("view");
  }

  return (
    <section id="personal-data" aria-labelledby="personal-data-heading" className="scroll-mt-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="personal-data-heading" className="font-display text-xl text-text-primary">
          {dict.profile.nav.personalData}
        </h2>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
            <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.notVerified}
          </span>
          {investorHydrated &&
            (investorResult ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-blue/40 bg-accent-blue/10 px-2.5 py-1 text-xs font-medium text-accent-blue">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.investorLabelPrefix}{" "}
                {dict.profile.investorProfile.categories[investorResult.category].label}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-negative/40 bg-negative/10 px-2.5 py-1 text-xs font-medium text-negative">
                <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.investorPending}
              </span>
            ))}
        </div>
      </div>
      <p className="mt-1 text-xs text-text-secondary">{copy.kycNote}</p>

      <div className="mt-6 rounded-lg border border-border bg-bg-surface p-6">
        <AvatarUpload />
      </div>

      {mode === "view" ? (
        <div className="mt-6 rounded-lg border border-border bg-bg-surface p-6">
          {justSaved && (
            <p className="mb-5 rounded-md border border-positive/30 bg-positive/10 px-3 py-2 text-xs text-positive">
              {copy.savedConfirmation}
            </p>
          )}

          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-xs text-text-muted">{copy.country}</dt>
              <dd className="mt-0.5 flex items-center gap-2 text-sm text-text-primary">
                {saved.pais ? (
                  <>
                    <Flag country={saved.pais.toLowerCase()} size="sm" />
                    {getCountryName(saved.pais, dict.lang)}
                  </>
                ) : (
                  copy.notInformed
                )}
              </dd>
            </div>
            <ReadField label={copy.fullName} value={display(saved.nomeCompleto)} />
            <ReadField label={savedDocumentText.label} value={display(saved.documento)} mono />
            <ReadField label={copy.dob} value={display(saved.dataNascimento)} mono />
            <ReadField label={copy.email} value={display(saved.email)} />
            <ReadField label={copy.phone} value={display(saved.telefone)} mono />
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <h3 className="text-xs font-medium uppercase tracking-wide text-text-muted">
              {copy.addressSection}
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <ReadField label={savedPostalLabel} value={display(saved.cep)} mono />
              <ReadField label={copy.street} value={display(saved.logradouro)} />
              <ReadField label={copy.number} value={display(saved.numero)} />
              <ReadField label={copy.complement} value={display(saved.complemento)} />
              <ReadField label={copy.neighborhood} value={display(saved.bairro)} />
              <ReadField
                label={copy.cityState}
                value={
                  saved.cidade.trim() || saved.estado.trim()
                    ? `${display(saved.cidade)} / ${saved.estado || "—"}`
                    : copy.notInformed
                }
              />
            </div>
          </div>

          <button
            type="button"
            onClick={startEdit}
            className="mt-6 inline-flex items-center gap-1.5 rounded-md border border-border px-4 py-2 text-sm font-medium text-text-primary hover:border-accent-blue"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            {copy.edit}
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 flex flex-col gap-6 rounded-lg border border-border bg-bg-surface p-6"
        >
          <fieldset className="flex flex-col gap-4">
            <legend className="text-xs font-medium uppercase tracking-wide text-text-muted">
              {copy.personalSection}
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <CountrySelect value={draft.pais} onChange={handleCountryChange} error={errors.pais} />
              <TextField
                id="pd-nome"
                label={copy.fullName}
                value={draft.nomeCompleto}
                onChange={handleFieldChange("nomeCompleto")}
                error={errors.nomeCompleto}
                autoComplete="name"
              />
              <TextField
                id="pd-documento"
                label={documentText.label}
                value={draft.documento}
                onChange={handleFieldChange("documento")}
                error={errors.documento}
                placeholder={documentText.placeholder}
              />
              <TextField
                id="pd-nascimento"
                label={copy.dob}
                value={draft.dataNascimento}
                onChange={handleFieldChange("dataNascimento")}
                error={errors.dataNascimento}
                inputMode="numeric"
                placeholder={copy.dateFormats[countryConfig.dateFormat]}
              />
              <TextField
                id="pd-email"
                label={copy.email}
                type="email"
                value={draft.email}
                onChange={handleFieldChange("email")}
                error={errors.email}
                autoComplete="email"
              />
              <TextField
                id="pd-telefone"
                label={copy.phone}
                value={draft.telefone}
                onChange={handleFieldChange("telefone")}
                error={errors.telefone}
                inputMode="tel"
                placeholder={countryConfig.phone.dialCode}
                autoComplete="tel"
              />
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4">
            <legend className="text-xs font-medium uppercase tracking-wide text-text-muted">
              {copy.addressSection}
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                id="pd-cep"
                label={postalLabel}
                value={draft.cep}
                onChange={handleFieldChange("cep")}
                error={errors.cep}
              />
              <TextField
                id="pd-logradouro"
                label={copy.street}
                value={draft.logradouro}
                onChange={handleFieldChange("logradouro")}
                error={errors.logradouro}
                autoComplete="address-line1"
              />
              <TextField
                id="pd-numero"
                label={copy.number}
                value={draft.numero}
                onChange={handleFieldChange("numero")}
                error={errors.numero}
              />
              <TextField
                id="pd-complemento"
                label={copy.complement}
                value={draft.complemento}
                onChange={handleFieldChange("complemento")}
              />
              <TextField
                id="pd-bairro"
                label={copy.neighborhood}
                value={draft.bairro}
                onChange={handleFieldChange("bairro")}
                error={errors.bairro}
              />
              <TextField
                id="pd-cidade"
                label={copy.city}
                value={draft.cidade}
                onChange={handleFieldChange("cidade")}
                error={errors.cidade}
                autoComplete="address-level2"
              />
              {countryConfig.states ? (
                <div>
                  <label htmlFor="pd-estado" className="mb-1 block text-xs text-text-muted">
                    {regionLabel}
                  </label>
                  <select
                    id="pd-estado"
                    value={draft.estado}
                    onChange={handleFieldChange("estado")}
                    aria-invalid={Boolean(errors.estado)}
                    aria-describedby={errors.estado ? "pd-estado-error" : undefined}
                    className={`w-full rounded-md border bg-bg-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue ${
                      errors.estado ? "border-negative" : "border-border"
                    }`}
                  >
                    <option value="">{copy.selectState}</option>
                    {countryConfig.states.map((uf) => (
                      <option key={uf} value={uf}>
                        {uf}
                      </option>
                    ))}
                  </select>
                  {errors.estado && (
                    <p id="pd-estado-error" role="alert" className="mt-1 text-xs text-negative">
                      {errors.estado}
                    </p>
                  )}
                </div>
              ) : (
                <TextField
                  id="pd-estado"
                  label={regionLabel}
                  value={draft.estado}
                  onChange={handleFieldChange("estado")}
                  error={errors.estado}
                  autoComplete="address-level1"
                />
              )}
            </div>
          </fieldset>

          <p className="text-[11px] text-text-muted">{copy.saveHint}</p>

          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-md bg-gradient-primary px-4 py-2 text-sm font-semibold text-text-primary"
            >
              {copy.save}
            </button>
            <button
              type="button"
              onClick={cancelEdit}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary"
            >
              {copy.cancel}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

function ReadField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs text-text-muted">{label}</dt>
      <dd className={`mt-0.5 text-sm text-text-primary ${mono ? "font-mono tabular-nums" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  inputMode,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "text" | "numeric" | "tel" | "email";
  placeholder?: string;
}): ReactNode {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs text-text-muted">
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`w-full rounded-md border bg-bg-base px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent-blue ${
          error ? "border-negative" : "border-border"
        }`}
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-xs text-negative">
          {error}
        </p>
      )}
    </div>
  );
}
