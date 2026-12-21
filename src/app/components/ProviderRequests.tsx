import { useEffect, useState } from "react";
import { getSupabaseClient } from "../lib/supabase";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";

interface ProviderRequest {
  id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  offers: { id: string; name: string }[];
  date_from: string;
  date_to: string;
  status: "pending" | "accepting" | "accepted" | "declined";
}

const labels = { pending: "Offen", accepting: "Zusage – E-Mail ausstehend", accepted: "Angenommen", declined: "Abgelehnt" };
const formatDate = (date: string) => date.split("-").reverse().join(".");

export function ProviderRequests({ providerId, token }: { providerId: string; token: string }) {
  const [rows, setRows] = useState<ProviderRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    getSupabaseClient().from("ProviderRequests")
      .select("id,customer_name,customer_email,customer_phone,offers,date_from,date_to,status")
      .eq("provider_id", providerId).order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        setLoadError(Boolean(error));
        setRows(error ? [] : data as ProviderRequest[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, [providerId, revision]);

  async function respond(id: string, decision: "accept" | "decline") {
    setBusy(id);
    setFeedback("");
    try {
      const response = await fetch(`/api/provider-requests/${id}/response`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setRows(current => current.map(row => row.id === id ? { ...row, status: result.status } : row));
      setFeedback(decision === "accept" ? "Anfrage angenommen. Die Bestätigung wurde zum Versand übergeben." : "Anfrage abgelehnt.");
    } catch (error) {
      setFeedback(error instanceof Error && error.message ? error.message : "Die Anfrage konnte nicht beantwortet werden.");
      setRevision(value => value + 1);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section aria-labelledby="provider-requests-title" className="mt-8 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 id="provider-requests-title" className="text-slate-900" style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600 }}>
          Eingegangene Anfragen
        </h2>
        <button type="button" disabled={loading || !!busy} onClick={() => { setFeedback(""); setRevision(value => value + 1); }}
          className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-50">Aktualisieren</button>
      </div>
      {feedback && <p role="status" className="mb-3 text-sm text-slate-700">{feedback}</p>}
      {loading ? <p role="status">Anfragen werden geladen …</p>
        : loadError ? <p role="alert" className="text-red-600">Anfragen konnten nicht geladen werden. Bitte aktualisieren Sie die Liste.</p>
        : rows.length === 0 ? <p className="text-sm text-slate-500">Für Ihre Angebote sind noch keine Anfragen eingegangen.</p>
        : <Table>
          <TableHeader><TableRow>
            <TableHead>Kontakt</TableHead><TableHead>Gewünschte Angebote</TableHead><TableHead>Zeitraum</TableHead>
            <TableHead>Status</TableHead><TableHead>Antwort</TableHead>
          </TableRow></TableHeader>
          <TableBody>{rows.map(row => (
            <TableRow key={row.id}>
              <TableCell><strong>{row.customer_name}</strong><br />{row.customer_email}<br />{row.customer_phone}</TableCell>
              <TableCell><ul>{row.offers.map(offer => <li key={offer.id}>{offer.name}</li>)}</ul></TableCell>
              <TableCell>{formatDate(row.date_from)}{row.date_from !== row.date_to && ` – ${formatDate(row.date_to)}`}</TableCell>
              <TableCell>{labels[row.status]}</TableCell>
              <TableCell><div className="flex flex-wrap gap-2">
                {(row.status === "pending" || row.status === "accepting") &&
                  <button type="button" disabled={!!busy} onClick={() => respond(row.id, "accept")}
                    className="rounded-xl bg-emerald-700 px-3 py-2 text-sm text-white hover:bg-emerald-800 disabled:opacity-50">
                    {row.status === "accepting" ? "Versand wiederholen" : "Annehmen"}
                  </button>}
                {row.status === "pending" &&
                  <button type="button" disabled={!!busy} onClick={() => respond(row.id, "decline")}
                    className="rounded-xl border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50">Ablehnen</button>}
                {busy === row.id && <span role="status" className="self-center text-xs">Wird gespeichert …</span>}
              </div></TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>}
    </section>
  );
}
