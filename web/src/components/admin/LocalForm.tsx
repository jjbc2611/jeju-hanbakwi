"use client";

// 이 파일이 하는 일: 관리자 "양조장 · 술 추가/수정" 폼(칸 목록은 lib/localForm.ts 의 FIELDS 를 따라 그립니다).
import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { btnOutline, btnPrimary, inputClass } from "@/components/ui";
import { errorMessage } from "@/lib/api";
import {
  FIELDS,
  KIND_LABEL,
  emptyValues,
  problemOf,
  rowToValues,
  type FieldDef,
  type LocalKind,
  type LocalRow,
  type LocalValues,
} from "@/lib/localForm";

const textareaClass = "w-full rounded-card border border-line bg-surface px-4 py-2.5 text-sm placeholder:text-muted";

export function LocalForm({
  kind,
  row,
  onSubmit,
  onClose,
}: {
  kind: LocalKind;
  /** 수정할 줄. null 이면 새로 추가 */
  row: LocalRow | null;
  onSubmit: (values: LocalValues) => Promise<void>;
  onClose: () => void;
}) {
  const label = KIND_LABEL[kind];
  const [values, setValues] = useState<LocalValues>(() => (row ? rowToValues(kind, row) : emptyValues(kind)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const problem = problemOf(kind, values);
    if (problem) {
      setError(problem); // 서버에 보내기 전에 먼저 알려 줍니다
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
      <form
        role="dialog"
        aria-modal="true"
        aria-label={row ? `${label} 수정` : `${label} 추가`}
        onSubmit={handleSubmit}
        className="mx-auto my-6 w-full max-w-lg space-y-4 rounded-card bg-surface p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-lg font-bold">{row ? `${label} 수정 · ${row.name}` : `${label} 추가`}</h2>
          <button type="button" onClick={onClose} aria-label="닫기" className="text-muted hover:text-ink">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        {FIELDS[kind].map((field) => (
          <label key={field.key} className="block space-y-1.5 text-sm">
            <span className="font-semibold">
              {field.label}
              {field.required ? " (필수)" : ""}
            </span>
            <Input field={field} value={values[field.key] ?? ""} onChange={(v) => setValues((prev) => ({ ...prev, [field.key]: v }))} />
            {field.help && <span className="block text-xs text-muted">{field.help}</span>}
          </label>
        ))}

        {error && (
          <p role="alert" className="text-sm text-primary">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={btnOutline}>
            취소
          </button>
          <button type="submit" disabled={busy} className={btnPrimary}>
            {busy ? "저장 중..." : "저장"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({ field, value, onChange }: { field: FieldDef; value: string; onChange: (value: string) => void }) {
  if (field.type === "textarea") {
    return <textarea rows={3} maxLength={field.max} value={value} onChange={(e) => onChange(e.target.value)} className={textareaClass} />;
  }
  if (field.type === "area") {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} appearance-auto`}>
        <option>제주시</option>
        <option>서귀포시</option>
      </select>
    );
  }
  return (
    <input
      type={field.type === "number" ? "number" : "text"}
      step={field.type === "number" ? "any" : undefined}
      maxLength={field.max}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={inputClass}
    />
  );
}
