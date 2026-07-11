"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type ClientStatus = "Новый" | "В работе" | "Закрыт";

type Client = {
  id: string;
  name: string;
  phone: string;
  status: ClientStatus;
  case_description: string | null;
  notes: string | null;
  created_at: string;
};

const STATUS_BADGE: Record<ClientStatus, { dot: string; pill: string }> = {
  Новый: {
    dot: "bg-moss",
    pill: "bg-[color:color-mix(in_srgb,var(--accent-moss)_14%,var(--background))] text-[color:color-mix(in_srgb,var(--accent-moss)_80%,black)]",
  },
  "В работе": {
    dot: "bg-brass",
    pill: "bg-[color:color-mix(in_srgb,var(--accent-brass)_14%,var(--background))] text-[color:color-mix(in_srgb,var(--accent-brass)_80%,black)]",
  },
  Закрыт: {
    dot: "bg-seal",
    pill: "bg-[color:color-mix(in_srgb,var(--accent-seal)_14%,var(--background))] text-[color:color-mix(in_srgb,var(--accent-seal)_80%,black)]",
  },
};

export default function ClientPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadClient();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function loadClient() {
    setLoading(true);
    setLoadError(null);
    setNotFound(false);
    try {
      const response = await fetch(`/api/clients/${id}`);
      const data = await response.json();

      if (response.status === 404) {
        setNotFound(true);
        return;
      }

      if (!response.ok) {
        setLoadError(data.error ?? "Не удалось загрузить клиента");
        return;
      }

      setClient(data);
      setNotes(data.notes ?? "");
    } catch {
      setLoadError("Не удалось загрузить клиента");
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveNotes() {
    setSaving(true);
    setSaveError(null);
    setSaved(false);

    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await response.json();

      if (!response.ok) {
        setSaveError(data.error ?? "Не удалось сохранить заметку");
        return;
      }

      setClient(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setSaveError("Не удалось сохранить заметку");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen p-6 sm:p-10 font-[family-name:var(--font-body)]">
      <div className="mx-auto max-w-3xl flex flex-col gap-8">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Карточка клиента</h1>
          <a
            href="/"
            className="rounded-full bg-background px-3 py-1.5 text-sm shadow-sm hover:opacity-80"
          >
            Назад к списку
          </a>
        </header>

        {loading && <p className="text-sm text-foreground/60">Загрузка…</p>}

        {!loading && notFound && (
          <section className="rounded-2xl bg-background p-4 shadow-sm sm:p-6">
            <p className="text-sm text-seal mb-4">Клиент не найден</p>
            <a
              href="/"
              className="rounded-full bg-foreground text-background px-4 py-2 text-sm font-medium"
            >
              Назад к списку
            </a>
          </section>
        )}

        {!loading && !notFound && loadError && (
          <section className="rounded-2xl bg-background p-4 shadow-sm sm:p-6">
            <p className="text-sm text-seal">{loadError}</p>
          </section>
        )}

        {!loading && !notFound && !loadError && client && (
          <>
            <section className="rounded-2xl bg-background p-4 shadow-sm sm:p-6 flex flex-col gap-3">
              <div>
                <div className="text-sm text-foreground/60">Имя</div>
                <div className="text-lg font-medium">{client.name}</div>
              </div>
              <div>
                <div className="text-sm text-foreground/60">Телефон</div>
                <div>{client.phone}</div>
              </div>
              <div>
                <div className="text-sm text-foreground/60">Статус</div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[client.status].pill}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${STATUS_BADGE[client.status].dot}`}
                  />
                  {client.status}
                </span>
              </div>
              <div>
                <div className="text-sm text-foreground/60">Дело</div>
                <div>{client.case_description || "—"}</div>
              </div>
            </section>

            <section className="rounded-2xl bg-background p-4 shadow-sm sm:p-6">
              <h2 className="text-lg font-semibold mb-4">Заметки юриста</h2>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={6}
                className="w-full rounded-xl border border-line bg-transparent px-3 py-2"
              />
              <div className="flex items-center gap-3 mt-3">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={saving}
                  className="rounded-full bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {saving ? "Сохраняем…" : "Сохранить"}
                </button>
                {saved && (
                  <span className="text-sm text-foreground/60">Сохранено</span>
                )}
                {saveError && (
                  <span className="text-sm text-seal">{saveError}</span>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
