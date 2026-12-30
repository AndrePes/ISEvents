import { Link } from "react-router";
import { LegalPage } from "../components/LegalPage";
import { OperatorAddress } from "../components/OperatorAddress";
import { termsVersion } from "../../../api/src/legalDocuments";

function OpenTerm({ children }: { children: string }) {
  return (
    <p className="border-l-4 border-brand-gold bg-surface px-5 py-4 text-base">
      <strong>Offen im Entwurf</strong><br />
      [{children}]
    </p>
  );
}

const sections = [
  {
    id: "geltungsbereich",
    title: "Geltungsbereich und Betreiber",
    content: (
      <>
        <p>Diese Allgemeinen Geschäftsbedingungen (AGB) regeln die Nutzung von ISEvents.
          Kunden suchen Ausstattung oder Dienstleistungen für eine Veranstaltung.
          Anbieter stellen ihre Leistungen vor und beantworten Anfragen.
          Vertragspartner für die Nutzung der Plattform ist der folgende Betreiber.</p>
        <OperatorAddress />
        <p>Die Bezeichnungen „Kunde“ und „Anbieter“ beschreiben Ihre Rolle auf ISEvents.
          Ob Sie als Verbraucher oder Unternehmer handeln, richtet sich nach dem Zweck
          des jeweiligen Geschäfts (§§ 13 und 14 BGB).</p>
        <p>Individuelle Vereinbarungen mit dem Betreiber haben Vorrang. Dieser Entwurf
          begründet durch seinen Aufruf keine vertraglichen Pflichten.</p>
        <OpenTerm>Voraussetzungen für die Nutzung, Zeitpunkt des Vertragsschlusses mit ISEvents und Einbeziehung der AGB für Kunden und Anbieter</OpenTerm>
      </>
    ),
  },
  {
    id: "kunden",
    title: "Für Kunden – Anfragen",
    content: (
      <>
        <p>Sie können ohne Konto Angebote suchen und <strong>kostenlos und unverbindlich</strong> anfragen.
          Wählen Sie den Zeitraum und die gewünschten Leistungen. Prüfen Sie Ihre Auswahl und
          Kontaktdaten vor dem Absenden. Korrigieren Sie fehlerhafte Angaben im Formular oder
          gehen Sie zur Auswahl zurück.</p>
        <p>Mit „Anfrage senden“ bitten Sie ISEvents, die Anfrage an die ausgewählten Anbieter
          weiterzuleiten. Jeder erhält Ihre Kontaktdaten, die Angaben zur Feier, Ihre Nachricht
          und die Auswahl seiner eigenen Leistungen. Verwenden Sie nur Kontaktdaten, die Sie
          für diese Anfrage angeben dürfen.</p>
        <p>Die Eingangsbestätigung dokumentiert den Eingang Ihrer Anfrage. Über ihre
          Verfügbarkeit entscheiden die Anbieter selbst. Eine Zusage löst eine E-Mail aus.
          Bei einer Absage versendet ISEvents derzeit keine automatische Nachricht.
          Weder eine Antwort noch ein bestimmter Antwortzeitpunkt ist garantiert.</p>
      </>
    ),
  },
  {
    id: "buchung",
    title: "Buchung und Stornierung",
    content: (
      <>
        <p className="rounded-lg bg-tint p-5 text-navy">
          <strong>Eine Zusage bestätigt nur die Verfügbarkeit.</strong> Durch die Anfrage,
          die Eingangsbestätigung oder die Zusage in ISEvents allein kommt keine verbindliche
          Buchung oder Reservierung zustande.</p>
        <p>Kunde und Anbieter schließen einen möglichen Miet- oder Dienstleistungsvertrag
          direkt miteinander. ISEvents vermittelt den Kontakt. Wer mehrere Anbieter
          beauftragt, trifft mit jedem eine eigene Vereinbarung.</p>
        <p>Klären Sie vor der Buchung den Leistungsumfang, den Termin und den Gesamtpreis
          einschließlich möglicher Kosten für Lieferung, Aufbau und Rückgabe. Achten Sie bei
          „ab“-Preisen auf die angegebene Einheit. Vereinbaren Sie auch Kaution, Zahlung und
          Stornobedingungen direkt mit dem Anbieter. ISEvents wickelt diese Zahlungen nicht ab.</p>
        <p>Wenden Sie sich bei Änderungen, Stornierungen oder Mängeln der gebuchten Leistung
          an Ihren Vertragspartner. Es gelten Ihre Vereinbarungen und die gesetzlichen Rechte.
          Das Löschen eines Angebots oder Kontos hebt eine getroffene Buchung nicht auf.</p>
      </>
    ),
  },
  {
    id: "anbieter",
    title: "Für Anbieter – Konto und Anfragen",
    content: (
      <>
        <p>Registrieren Sie sich mit richtigen und aktuellen Angaben. Wenn Sie für ein Unternehmen
          handeln, benötigen Sie eine entsprechende Berechtigung. Halten Sie das Passwort geheim
          und informieren Sie uns bei Verdacht auf einen unbefugten Zugriff.</p>
        <p>Sie erhalten Anfragen zu Ihren Leistungen im Anbieterpostfach und per E-Mail.
          Prüfen Sie vor der Antwort die Verfügbarkeit aller angefragten Leistungen.
          Mit „Annehmen“ bestätigen Sie die Verfügbarkeit für den angefragten Zeitraum.
          Klären Sie abweichende Termine oder Teilleistungen direkt mit dem Kunden.</p>
        <p>Nutzen Sie die übermittelten Kontaktdaten für die Bearbeitung der Anfrage und
          gegebenenfalls für die Vertragsabwicklung. Die Anfrage erteilt keine Erlaubnis für
          Werbung. Für die eigene Verarbeitung der Kundendaten sind Sie selbst verantwortlich.</p>
        <OpenTerm>Zulassung privater und gewerblicher Anbieter, erforderliche Nachweise und Verfahren zur Prüfung der Anbieterangaben</OpenTerm>
      </>
    ),
  },
  {
    id: "angebote",
    title: "Angebote und Fotos",
    content: (
      <>
        <p>Beschreiben Sie Ihre Leistungen zutreffend. Halten Sie Preise, Abrechnungseinheiten,
          Zusatzkosten und belegte Termine aktuell. Als gewerblicher Anbieter erfüllen Sie die
          für Ihr Angebot geltenden Informationspflichten gegenüber Kunden selbst.</p>
        <p>Veröffentlichen Sie nur Texte und Bilder, für die Sie die erforderlichen Rechte
          besitzen. Beachten Sie die Rechte abgebildeter Personen. Rechtswidrige, irreführende
          oder fremde Inhalte ohne entsprechende Erlaubnis sind unzulässig.</p>
        <p>ISEvents verarbeitet hochgeladene Fotos in mehreren Größen für die Darstellung im Katalog.
          <strong> Ausblenden entfernt ein Foto nicht.</strong> Es bleibt über den direkten Link
          öffentlich erreichbar. Entfernen Sie das Foto im Angebot und speichern Sie die Änderung.
          Bereits abgerufene Kopien können im Zwischenspeicher verbleiben.</p>
        <OpenTerm>Umfang und Dauer der Nutzungsrechte an Texten und Bildern, technische Weitergabe an Dienstleister und etwaige weitere Veröffentlichungskanäle</OpenTerm>
      </>
    ),
  },
  {
    id: "abos",
    title: "Anbietertarife und Zahlung",
    content: (
      <>
        <p>Neue Anbieterkonten starten im Tarif „Starter“. Den jeweiligen Preis, die Zahl der
          sichtbaren Angebote, das Fotolimit je Angebot und die Supportleistungen finden Sie
          im <Link to="/anbieter#abos">Tarifvergleich</Link>. Den zugeordneten Tarif sehen Sie im Profil.</p>
        <p>Tarifwechsel fragen Sie per E-Mail an. Die Abrechnung erfolgt außerhalb der App.
          Bei einem Wechsel zu einem niedrigeren Limit bleiben bestehende Angebote und Fotos
          erhalten. Weitere Veröffentlichungen oder zusätzliche Fotos sind erst möglich,
          wenn im jeweiligen Tarif wieder Platz ist.</p>
        <OpenTerm>Abschluss und Beginn kostenpflichtiger Abos, verbindliche Gesamtpreise mit Steuerangaben, Abrechnungszeitraum, Zahlungsart, Fälligkeit, mögliche Provisionen und Abrechnung bei Tarifwechsel</OpenTerm>
      </>
    ),
  },
  {
    id: "sortierung",
    title: "Sortierung und Datenzugang",
    content: (
      <>
        <p>Im Katalog erscheinen sichtbare Angebote, für die im gewählten Zeitraum kein
          belegter Tag hinterlegt ist. Sie können die Auswahl nach Kategorie eingrenzen.
          Standardmäßig stehen höhere Bewertungen zuerst. Alternativ können Sie nach dem
          hinterlegten Preis aufsteigend sortieren. Dabei werden unterschiedliche Preiseinheiten
          nicht umgerechnet. Bei gleichem Wert ist das neuere Angebot zuerst zu sehen.</p>
        <p>Die Vorschau auf der Startseite bevorzugt unterschiedliche Kategorien unter den
          neuesten Angeboten. Der gebuchte Tarif bestimmt die Zahl möglicher Einträge,
          aber nicht deren Rang im Katalog. ISEvents verspricht keine bestimmte Zahl an Anfragen.</p>
        <p>Anbieter können eigene Profildaten und Angebote bearbeiten und die an sie gerichteten
          Anfragen mit Kontaktdaten, Zeitraum, Leistungen und Bearbeitungsstand einsehen.
          Das Postfach gewährt keinen Zugriff auf die Anfragen anderer Anbieter.
          Die <Link to="/datenschutz">Datenschutzerklärung</Link> erläutert die Verarbeitung
          durch ISEvents und die eingesetzten Dienstleister.</p>
        <OpenTerm>Herkunft und Überprüfung von Bewertungen, etwaige weitere Datenzugänge und Exportmöglichkeiten nach Vertragsende</OpenTerm>
      </>
    ),
  },
  {
    id: "widerruf",
    title: "Widerruf für Verbraucher",
    content: (
      <>
        <p>Wenn Sie lediglich unverbindlich angefragt haben, müssen Sie keine Buchung widerrufen.
          Haben Sie einen Vertrag geschlossen, hängt ein gesetzliches Widerrufsrecht insbesondere
          vom Vertragsgegenstand und der Art des Vertragsschlusses ab. Bei bestimmten
          termingebundenen Freizeitdienstleistungen kann eine gesetzliche Ausnahme greifen
          (<a href="https://www.gesetze-im-internet.de/bgb/__312g.html" rel="noreferrer">§ 312g BGB</a>).</p>
        <p>Richten Sie einen Widerruf für die gebuchte Leistung an den jeweiligen Anbieter.
          Für einen Vertrag mit dem Plattformbetreiber wenden Sie sich an ISEvents.
          Gesetzliche Widerrufsrechte bleiben unberührt.</p>
        <OpenTerm>Für Verbraucherverträge mit ISEvents je nach Vertragsmodell Widerrufsbelehrung, Musterformular und elektronische Widerrufsmöglichkeit ergänzen</OpenTerm>
      </>
    ),
  },
  {
    id: "beschwerden",
    title: "Meldungen und Beschwerden",
    content: (
      <>
        <p>Nutzen Sie ISEvents nur für ernst gemeinte Anfragen und rechtmäßige Angebote.
          Scheinanfragen, Spam, das Auslesen fremder Kontaktdaten für Werbezwecke und
          die Manipulation von Bewertungen sind untersagt.</p>
        <p>Bei Problemen mit der Plattform oder mutmaßlich rechtswidrigen Inhalten erreichen Sie uns
          unter <a href="mailto:info@isevents.de">info@isevents.de</a>. Geben Sie möglichst den
          Link zum betroffenen Angebot und den Grund Ihrer Meldung an.</p>
        <OpenTerm>Verfahren zur Prüfung von Meldungen, Einsatz automatisierter Prüfungen, Gründe und Dauer von Einschränkungen oder Sperren, Begründung, Beschwerdewege, Fristen und gegebenenfalls Mediatoren</OpenTerm>
      </>
    ),
  },
  {
    id: "vertragsende",
    title: "Kündigung und Änderungen",
    content: (
      <>
        <p>Abmelden beendet die aktuelle Sitzung. Ein Tarifwechsel, die Kündigung eines Abos
          und die Löschung des Kontos sind unterschiedliche Vorgänge. Das Ausblenden eines
          Angebots ist keine Kündigung. Gesetzliche Kündigungsrechte, insbesondere das Recht
          zur Kündigung aus wichtigem Grund, bleiben unberührt.</p>
        <OpenTerm>Laufzeit, Verlängerung, Kündigungsfristen und Kündigungswege je Tarif, Kontoschließung und Umgang mit offenen Anfragen und Guthaben</OpenTerm>
        <p>Die Veröffentlichung einer neuen Fassung allein ändert bestehende Verträge nicht.
          Für laufende Verträge sind die gesetzlichen und vertraglich vereinbarten Voraussetzungen
          einer Änderung zu beachten.</p>
        <OpenTerm>Verfahren für Änderungen der AGB, Preise und Leistungen, Mitteilung, Vorlaufzeit und Rechte der Betroffenen</OpenTerm>
      </>
    ),
  },
  {
    id: "haftung",
    title: "Haftung und Streitbeilegung",
    content: (
      <>
        <p>Für eigene Leistungen haftet der Plattformbetreiber nach den gesetzlichen Vorschriften.
          Für die Erfüllung einer Buchung sind die jeweiligen Vertragspartner verantwortlich.
          Ansprüche gegen ISEvents wegen eigener Pflichtverletzungen bleiben unberührt.</p>
        <p>Angaben zum Betreiber und zur Verbraucherstreitbeilegung finden Sie im{" "}
          <Link to="/impressum#streitbeilegung">Impressum</Link>. Für das anwendbare Recht
          und den Gerichtsstand gelten die gesetzlichen Bestimmungen.</p>
        <OpenTerm>Erklärung zur Teilnahme an der Verbraucherschlichtung und gegebenenfalls zuständige Schlichtungsstelle entsprechend dem Impressum</OpenTerm>
      </>
    ),
  },
];

export function TermsPage() {
  return (
    <LegalPage
      title="Allgemeine Geschäftsbedingungen"
      version={termsVersion}
      intro={
        <>
          Hier finden Sie die Bedingungen <Link className="text-brand-dark underline underline-offset-4" to="#kunden">für Kunden</Link>{" "}
          und <Link className="text-brand-dark underline underline-offset-4" to="#anbieter">für Anbieter</Link>.
          Die markierten Punkte sind noch nicht festgelegt.
        </>
      }
      sections={sections}
      source={
        <button type="button" className="underline underline-offset-4" onClick={() => window.print()}>
          AGB drucken oder als PDF sichern
        </button>
      }
    />
  );
}
