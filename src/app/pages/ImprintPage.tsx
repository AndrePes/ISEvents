import { LegalPage } from "../components/LegalPage";
import { OperatorAddress } from "../components/OperatorAddress";

const sections = [
  {
    id: "betreiber",
    title: "Betreiber und Kontakt",
    content: (
      <>
        <p>Angaben zum Betreiber von ISEvents nach § 5 DDG und{" "}
          <a href="https://www.gesetze-bayern.de/Content/Document/MStV-18" rel="noreferrer">
            § 18 Abs. 1 Medienstaatsvertrag
          </a>
        </p>
        <OperatorAddress>
          <br />Telefon [Telefonnummer mit Vorwahl]
        </OperatorAddress>
        <p><strong>Vertretung bei juristischen Personen</strong><br />
          [Vor- und Nachname, Funktion und vollständige Anschrift]</p>
      </>
    ),
  },
  {
    id: "register",
    title: "Register und Kennnummern",
    content: (
      <dl className="space-y-4">
        <div>
          <dt className="font-bold text-navy">Registereintrag, falls vorhanden</dt>
          <dd>[Register, zuständiges Registergericht und Registernummer]</dd>
        </div>
        <div>
          <dt className="font-bold text-navy">Umsatzsteuer-Identifikationsnummer</dt>
          <dd>[USt-IdNr. nach § 27a UStG, sofern erteilt]</dd>
        </div>
        <div>
          <dt className="font-bold text-navy">Wirtschafts-Identifikationsnummer</dt>
          <dd>[W-IdNr. nach § 139c AO, sofern erteilt]</dd>
        </div>
      </dl>
    ),
  },
  {
    id: "kontaktstellen",
    title: "Kontaktstellen",
    content: (
      <>
        <p>Für Fragen zur Plattform erreichen Sie uns unter{" "}
          <a href="mailto:info@isevents.de">info@isevents.de</a>.</p>
        <p><strong>Kontakt für Nutzerinnen und Nutzer nach Art. 12 DSA</strong><br />
          [Elektronische Kontaktmöglichkeiten]</p>
        <p><strong>Kontakt für Behörden nach Art. 11 DSA</strong><br />
          [Elektronische Kontaktadresse und verfügbare Sprachen]</p>
      </>
    ),
  },
  {
    id: "streitbeilegung",
    title: "Verbraucherstreitbeilegung",
    content: (
      <>
        <p>Hinweis nach{" "}
          <a href="https://www.gesetze-im-internet.de/vsbg/__36.html" rel="noreferrer">
            § 36 Verbraucherstreitbeilegungsgesetz
          </a>
        </p>
        <p>[Erklärung zur Bereitschaft oder Verpflichtung zur Teilnahme an einem
          Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle]</p>
        <p>[Bei Teilnahmeverpflichtung Name, Anschrift und Website der zuständigen
          Schlichtungsstelle sowie Erklärung zur Teilnahme vor dieser Stelle]</p>
      </>
    ),
  },
];

export function ImprintPage() {
  return (
    <LegalPage
      title="Impressum"
      updated="2026-12-23"
      intro="ISEvents vermittelt Anfragen für Eventausstattung und Dienstleistungen in Gifhorn, Isenbüttel und Umgebung."
      sections={sections}
      source={
        <a href="https://www.gesetze-im-internet.de/ddg/__5.html" rel="noreferrer" className="underline underline-offset-4">
          § 5 Digitale-Dienste-Gesetz (DDG)
        </a>
      }
    />
  );
}
