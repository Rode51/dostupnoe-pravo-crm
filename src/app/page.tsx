"use client";

import { useEffect, useState } from "react";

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

const STATUSES: ClientStatus[] = ["Новый", "В работе", "Закрыт"];
const STATUS_ORDER: Record<ClientStatus, number> = {
  Новый: 0,
  "В работе": 1,
  Закрыт: 2,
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

const COUNTER_ACCENT: Record<ClientStatus, string> = {
  Новый: "border-l-moss",
  "В работе": "border-l-brass",
  Закрыт: "border-l-seal",
};

type Tab = "active" | "archive" | "all";

const TABS: { key: Tab; label: string }[] = [
  { key: "active", label: "Активные" },
  { key: "archive", label: "Архив" },
  { key: "all", label: "Все" },
];

export default function Home() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [caseDescription, setCaseDescription] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState<Tab>("active");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [sortBy, setSortBy] = useState<"date" | "status" | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  function handleSort(field: "date" | "status") {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "date" ? "desc" : "asc");
    }
  }

  useEffect(() => {
    loadClients();
  }, []);

  useEffect(() => {
    if (!showForm) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setShowForm(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showForm]);

  async function loadClients() {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await fetch("/api/clients");
      const data = await response.json();

      if (!response.ok) {
        setLoadError(data.error ?? "Не удалось загрузить клиентов");
        return;
      }

      setClients(data);
    } catch {
      setLoadError("Не удалось загрузить клиентов");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          case_description: caseDescription || undefined,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        setFormError(data.error ?? "Не удалось добавить клиента");
        return;
      }

      setClients((prev) => [data, ...prev]);
      setName("");
      setPhone("");
      setCaseDescription("");
      setShowForm(false);
    } catch {
      setFormError("Не удалось добавить клиента");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id: string, status: ClientStatus) {
    try {
      const response = await fetch(`/api/clients/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();

      if (!response.ok) {
        return;
      }

      setClients((prev) => prev.map((c) => (c.id === id ? data : c)));
    } catch {
      // молча — статус в таблице просто не изменится
    }
  }

  const counts = STATUSES.reduce(
    (acc, status) => {
      acc[status] = clients.filter((c) => c.status === status).length;
      return acc;
    },
    {} as Record<ClientStatus, number>
  );

  const tabFilteredClients = clients.filter((c) => {
    if (tab === "active") return c.status === "Новый" || c.status === "В работе";
    if (tab === "archive") return c.status === "Закрыт";
    return true;
  });

  const searchQuery = search.trim().toLowerCase();
  const filteredClients = searchQuery
    ? tabFilteredClients.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery) ||
          c.phone.toLowerCase().includes(searchQuery)
      )
    : tabFilteredClients;

  const sortedClients = sortBy
    ? [...filteredClients].sort((a, b) => {
        const diff =
          sortBy === "date"
            ? new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
            : STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
        return sortDir === "asc" ? diff : -diff;
      })
    : filteredClients;

  function sortIndicator(field: "date" | "status") {
    if (sortBy !== field) return null;
    return <span className="text-foreground/50">{sortDir === "asc" ? "▲" : "▼"}</span>;
  }

  return (
    <div className="min-h-screen p-6 sm:p-10 font-[family-name:var(--font-body)]">
      <div className="mx-auto max-w-5xl flex flex-col gap-8">
        <header className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">Доступное Право — клиенты</h1>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-medium shadow-sm hover:opacity-90"
          >
            + Добавить
          </button>
        </header>

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STATUSES.map((status) => (
            <div
              key={status}
              className={`rounded-2xl bg-background pl-5 pr-4 py-4 shadow-sm border-l-4 ${COUNTER_ACCENT[status]}`}
            >
              <div className="text-sm text-foreground/60">{status}</div>
              <div className="text-3xl font-mono font-semibold">
                {counts[status]}
              </div>
            </div>
          ))}
        </section>

        <section className="rounded-2xl bg-background p-4 shadow-sm sm:p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <h2 className="text-lg font-semibold">Клиенты</h2>
            <div className="flex items-center gap-2 text-sm">
              <a
                href="https://t.me/Pravo5151_bot"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-background px-3 py-1.5 shadow-sm hover:opacity-80"
              >
                Подключить уведомления в Telegram
              </a>
              <span className="text-foreground/60">
                откройте бота и нажмите Старт, чтобы получать уведомления о
                новых клиентах
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="inline-flex items-center gap-1 rounded-full bg-line/30 p-1">
              {TABS.map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    tab === key
                      ? "bg-brass text-background shadow-sm"
                      : "text-foreground/60 hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <input
              type="text"
              placeholder="Поиск по имени или телефону"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-full bg-background px-4 py-1.5 text-sm shadow-sm w-full sm:w-64"
            />
          </div>

          {loading && <p className="text-sm text-foreground/60">Загрузка…</p>}
          {loadError && <p className="text-sm text-seal">{loadError}</p>}

          {!loading && !loadError && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="text-left border-b border-line">
                    <th className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => handleSort("date")}
                        className="inline-flex items-center gap-1 hover:text-foreground/80"
                      >
                        Дата {sortIndicator("date")}
                      </button>
                    </th>
                    <th className="py-3 pr-4">Имя</th>
                    <th className="py-3 pr-4">Телефон</th>
                    <th className="py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => handleSort("status")}
                        className="inline-flex items-center gap-1 hover:text-foreground/80"
                      >
                        Статус {sortIndicator("status")}
                      </button>
                    </th>
                    <th className="py-3 pr-4">Дело</th>
                    <th className="py-3 pr-4"></th>
                  </tr>
                </thead>
                <tbody>
                  {sortedClients.map((client) => (
                    <tr key={client.id} className="border-b border-line/60">
                      <td className="py-3 pr-4 whitespace-nowrap text-foreground/70">
                        {new Date(client.created_at).toLocaleDateString("ru-RU")}
                      </td>
                      <td className="py-3 pr-4">{client.name}</td>
                      <td className="py-3 pr-4">{client.phone}</td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_BADGE[client.status].pill}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${STATUS_BADGE[client.status].dot}`}
                            />
                            {client.status}
                          </span>
                          <select
                            value={client.status}
                            onChange={(e) =>
                              handleStatusChange(
                                client.id,
                                e.target.value as ClientStatus
                              )
                            }
                            className="rounded-full border border-line bg-transparent px-2 py-0.5 text-xs"
                          >
                            {STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td
                        className="py-3 pr-4 max-w-[240px] truncate"
                        title={client.case_description ?? ""}
                      >
                        {client.case_description || "—"}
                      </td>
                      <td className="py-3 pr-4">
                        <a
                          href={`/clients/${client.id}`}
                          className="underline underline-offset-2 hover:text-seal"
                        >
                          Открыть
                        </a>
                      </td>
                    </tr>
                  ))}
                  {sortedClients.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-6 text-center text-foreground/60"
                      >
                        {clients.length === 0
                          ? "Пока нет клиентов"
                          : "Ничего не найдено"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-4 pt-24 backdrop-blur-sm"
          onClick={() => setShowForm(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-background p-6 shadow-xl"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Добавить клиента</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                aria-label="Закрыть"
                className="rounded-full px-2 py-1 text-foreground/60 hover:bg-line/30 hover:text-foreground"
              >
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Имя"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl border border-line bg-transparent px-3 py-2"
              />
              <input
                type="text"
                placeholder="Телефон"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl border border-line bg-transparent px-3 py-2"
              />
              <input
                type="text"
                placeholder="Дело"
                value={caseDescription}
                onChange={(e) => setCaseDescription(e.target.value)}
                className="rounded-xl border border-line bg-transparent px-3 py-2"
              />
              {formError && <p className="text-sm text-seal">{formError}</p>}
              <div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-full bg-foreground text-background px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {submitting ? "Добавляем…" : "Добавить"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
