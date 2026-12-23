# ISEvents – Kontext für künftige Chats

Stand 21.12.2026 · Branch `dev` · Commit `a45f327`. Vor Änderungen den aktuellen Git-Stand prüfen. Die letzte Änderung führte Bird als E-Mail-Dienst und die Anfrageübersicht im Anbieterprofil ein.

## Produkt und Umfang

ISEvents vermittelt Veranstaltungstechnik und Dienstleistungen zunächst im Raum Isenbüttel und Gifhorn. Privatpersonen und Unternehmen wählen Angebote im Katalog und stellen eine gemeinsame Anfrage an die beteiligten Anbieter. Eine Zusage bestätigt die Verfügbarkeit. Eine verbindliche Buchung lässt sich daraus allein nicht ableiten.

Die README verbindet aktuellen Funktionsumfang und Zukunftspläne. KI-Assistent, automatisches Matching und Kalenderintegration mit iCal sind als Ausblick zu behandeln. Aktuell bestimmt die Angebotsauswahl die Empfänger.

## Vom Katalog bis zur Antwort

1. Das React-Frontend nutzt TypeScript, Vite und Tailwind. Einstieg über `src/app/routes.tsx` mit Startseite, `/catalog`, `/login`, `/profile` und `/success`. Unter `src/app/lib/` liegen Supabase-Client, Authentifizierung sowie Katalog- und Anbieterzugriffe.
2. `CatalogPage.tsx` lädt Angebote aus Supabase. `src/app/components/RequestModal.tsx` schickt die Anfrage mit Angebots-IDs in `items` an `POST /api/sendMail`.
3. Die Azure Function `api/src/functions/sendMail.ts` ermittelt Anbieter und Adressen über `EquipmentServices` und `Provider`, legt einen Eintrag in `BookingRequests` an und übergibt die Verarbeitung an Azure Storage Queue. HTTP 202 mit `Pending` bestätigt den Eingang.
4. `mailWorker.ts` erstellt je Anfrage und Anbieter einen Eintrag in `ProviderRequests` und versendet Anbieterbenachrichtigungen und Kundenbestätigung über `api/src/birdEmail.ts`. `Completed` bedeutet, dass Bird alle Nachrichten angenommen hat. Die tatsächliche Zustellung und die Entscheidungen der Anbieter sind davon getrennt.
5. Unter `/profile` verwalten Anbieter Profil, Angebote und Anfragen. `src/app/components/ProviderRequests.tsx` liest den eigenen Posteingang und sendet Entscheidungen an `/api/provider-requests/{id}/response`. Zuständig ist `respondToProviderRequest.ts`. Zusagen lösen eine E-Mail aus, Absagen werden nur gespeichert. Bei unbestätigtem Versand lässt sich die E-Mail erneut anstoßen.

## Entwicklung und Prüfung

- Node.js ab 22 für die API und Azure Functions Core Tools verwenden. Abhängigkeiten mit `npm ci` im Projektstamm und separat in `api/` installieren.
- Im Projektstamm `npm run dev` und in einem zweiten Terminal unter `api/` `npm start` ausführen. Vite leitet `/api` an Port 7071 weiter.
- Frontend mit `npm run build` im Stamm prüfen. Unter `api/` kompiliert `npm test` die Functions und testet Mail-Worker und Anbieterantworten.
- Frontend-Konfiguration in `.env` über `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY`. Serverseitig in `api/local.settings.json` unter `Values` bzw. in Azure werden `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `AzureWebJobsStorage`, `BIRD_API_KEY` und `EMAIL_SENDER` benötigt. Die Queue heißt standardmäßig `mail-requests`. Keine geheimen Werte in Frontend, Git oder Chat übernehmen.

## Vor dem Deployment

GitHub Actions deployt bei Push auf `main` nach Azure Static Web Apps. Vor dem Rollout der Anfrageübersicht prüfen, ob `supabase/migrations/202612210001_provider_requests.sql` in der Zieldatenbank angewendet wurde. Die Migration beschränkt den Lesezugriff per Row Level Security auf eigene Anfragen. Entscheidungen schreibt das Backend. Historische Anfragen werden mangels gespeicherter Kontaktdaten und Positionen nicht nachgetragen.

Diese Zusammenfassung beschreibt den lokalen Quellstand. Der Zustand der Cloud-Dienste und der produktiven Datenbank wurde nicht geprüft.
