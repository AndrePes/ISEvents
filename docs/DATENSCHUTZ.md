# Datenschutzerklärung vor der Veröffentlichung prüfen

Die öffentliche Route `/datenschutz` zeigt den [Entwurf](../src/app/pages/PrivacyPage.tsx). Sie ist ohne Anmeldung erreichbar. Die Kontaktangaben im Entwurf sind Platzhalter. Die USA sind als überwiegender Cloud-Standort vorgesehen. Die tatsächlichen Empfänger, Regionen und Garantien sind noch zu bestätigen.

## Angaben für die endgültige Fassung

- [ ] Vollständigen Namen bzw. Firma, Rechtsform und Postanschrift in [OperatorAddress](../src/app/components/OperatorAddress.tsx) einsetzen. Erreichbarkeit von `info@isevents.de` prüfen. Falls benannt, Kontakt der datenschutzbeauftragten Person angeben. Sonst den entsprechenden Platzhalter entfernen. Bei Bedarf die Vertretung in der EU ergänzen.
- [ ] Interessenabwägung und Löschkriterien für die Bestätigungsnachweise prüfen. Vor Freigabe die endgültigen Texte archivieren und eigene Versionskennungen vergeben.
- [ ] Pro Dienst Vertragspartner, Datenschutzrolle, Unterauftragnehmer, Datenarten, Standorte, Fernzugriffe und Übermittlungsgrundlage abgleichen. Verträge zur Auftragsverarbeitung nach Art. 28 DSGVO prüfen, soweit die Dienste im Auftrag handeln.
- [ ] Für US-Empfänger die konkrete Gesellschaft und den Geltungsbereich der aktiven Zertifizierung in der [DPF-Liste](https://www.dataprivacyframework.gov/list) prüfen. Bei Standardvertragsklauseln die Übermittlungsprüfung und nötige Zusatzmaßnahmen dokumentieren. Tatsächlich eingesetzte Grundlage und Bezugsmöglichkeit für Garantien je Dienst eintragen.
- [ ] Fristen oder belastbare Löschkriterien je Zweck hinterlegen. Beginn, Ausnahmen, zuständige Stelle und tatsächliche Löschung einschließlich Sicherungskopien prüfen. Der vorliegende App-Code enthält keine regelmäßige Löschung abgeschlossener Anfragen.
- [ ] Rechtsgrundlagen mit den Verträgen und Abläufen abgleichen. Insbesondere die Erforderlichkeit der Pflichtangabe Telefon, Interessenabwägungen, öffentliche Bilder mit Personen und den Umgang mit sensiblen Angaben prüfen. Bei indirekter Erhebung die Information der Betroffenen nach Art. 14 sicherstellen. Die Seite allein erreicht beispielsweise abgebildete Dritte nicht.
- [ ] Auf dem Produktivsystem Speicherzugriffe, Cookies, Protokollierung, externe Bilder und Öffnungs- oder Klickmessung im E-Mail-Dienst prüfen. Für nicht unbedingt erforderliche Gerätezugriffe vorab die Einwilligung nach § 25 TDDDG klären.
- [ ] Auskunft, Berichtigung, Widerspruch und Löschung anhand einer Testanfrage durchspielen. Danach offene Textstellen ersetzen, Stand aktualisieren und Entwurfskennzeichnung entfernen.

## Nachweise zu AGB und Datenschutz

Die [Migration](../supabase/migrations/20261223224930_legal_acceptances.sql) speichert für neue Anbieterregistrierungen und Kundenanfragen jeweils einen Datensatz in `isevents_private.legal_acceptances`. Beim Anbieter zählt die Registrierung, auch wenn die E-Mail-Bestätigung noch aussteht. Für Kunden zählt die Anlage der Anfrage, unabhängig von Zustellung und Anbieterantwort. Beide Zeitstempel stammen aus derselben Datenbankanweisung. Die Kennungen verweisen entweder auf `auth.users.id` oder auf `BookingRequests.id`. Bei Löschung des jeweiligen Ursprungsdatensatzes wird der Nachweis mitgelöscht.

Für die Prüfung im SQL-Editor die jeweilige Kennung einsetzen. Bei Kundenanfragen statt `provider_user_id` nach `booking_request_id` filtern.

```sql
select terms_version, terms_accepted_at, privacy_version, privacy_acknowledged_at
from isevents_private.legal_acceptances
where provider_user_id = '<UUID>'::uuid;
```

Bei einer Textänderung die betreffende Version in [legalDocuments.ts](../api/src/legalDocuments.ts) erhöhen und per neuer Migration die Funktion `isevents_private.check_legal_acceptance` aktualisieren. Frontend, API und Datenbank koordiniert ausrollen. Alte Anmeldeformulare ohne gültige Bestätigung werden abgewiesen. Die neue API speichert die Anfrage zusammen mit dem Nachweis. Alte API-Versionen nutzen noch den direkten Insert und erfassen keinen Nachweis. Bestehende Datensätze bleiben unverändert. Die Texte selbst sind über den jeweiligen Release zu archivieren.

## Wo Daten anfallen

| Bereich | Abgleich mit dem Betrieb |
| --- | --- |
| Microsoft Azure | Static Web Apps, Functions, Application Insights und Storage Queue einschließlich fehlgeschlagener Nachrichten. Die Warteschlange enthält die gesamte Anfrage. |
| Supabase | Auth einschließlich Registrierungsmetadaten, Provider, BookingRequests, ProviderRequests, Angebotsdaten, Datenbanksicherungen und öffentliche Fotodateien. Ausblenden entfernt Fotos nicht. Nach fehlgeschlagener Löschung auch verwaiste Dateien prüfen. |
| Bird und weitere Maildienste | Versandregion des produktiven Bird-Workspaces, Zustellprotokolle, E-Mail-Inhalte, Bestätigungsmails der Anmeldung, Kontaktpostfach und Aufbewahrung bei den Empfängern. |
| Katalog und Browser | Alte externe Bildadressen, lokaler Sitzungsspeicher, Anmeldedaten im Browserspeicher, Cache und Suchparameter in URLs. Der optionale Anlass kann Rückschlüsse auf Religion zulassen. |

Rechtsquellen sind insbesondere die [DSGVO, Art. 5 bis 9, 12 bis 22, 28, 32, 44 bis 49 und 77](https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu), [§ 25 TDDDG](https://www.gesetze-im-internet.de/ttdsg/__25.html) und der [Angemessenheitsbeschluss zum EU-US Data Privacy Framework](https://eur-lex.europa.eu/eli/dec_impl/2023/1795/oj/deu).
