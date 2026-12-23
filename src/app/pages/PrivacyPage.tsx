import { useEffect } from "react";
import { Link, useLocation } from "react-router";
import { ArrowLeft, ArrowUp } from "lucide-react";

const contact = <a href="mailto:info@isevents.de">info@isevents.de</a>;

const sections = [
  {
    id: "kontakt",
    title: "Verantwortlicher und Kontakt",
    content: (
      <>
        <p>Für die Verarbeitung Ihrer personenbezogenen Daten auf ISEvents ist folgender
          Betreiber verantwortlich (Art. 13 und 14 DSGVO).</p>
        <address className="border-l-4 border-brand-gold bg-surface px-5 py-4 not-italic">
          <strong>[Vollständiger Name oder Firma mit Rechtsform]</strong><br />
          [Straße und Hausnummer]<br />
          [Postleitzahl, Ort und Land]<br />
          {contact}
        </address>
        <p>Datenschutzbeauftragte Person (falls benannt)<br />
          [Kontaktadresse für vertrauliche Anfragen]</p>
        <p>Bei Fragen oder zur Ausübung Ihrer Rechte können Sie uns auch ohne Konto schreiben.
          Sie sind gesetzlich nicht verpflichtet, ein Konto anzulegen oder eine Anfrage zu stellen.
          Welche Angaben wir für die einzelnen Leistungen benötigen, erfahren Sie unten.</p>
      </>
    ),
  },
  {
    id: "besuch",
    title: "Seitenbesuch und Suche",
    content: (
      <>
        <p>Wenn Sie ISEvents aufrufen, verarbeiten die beteiligten Server Ihre IP-Adresse,
          den Zeitpunkt, die angeforderte Adresse, Browserinformationen und den Antwortstatus.
          Wir nutzen diese Daten und Fehlerprotokolle, um die Seite auszuliefern, Störungen zu
          beheben und Angriffe abzuwehren. Das sind unsere berechtigten Interessen nach
          Art. 6 Abs. 1 lit. f DSGVO.</p>
        <p>Ihr Browser vergleicht den gewählten Zeitraum mit den belegten Tagen der Angebote.
          Zeitraum, optionaler Anlass, eine Angebotskennung und nach dem Versand die Anzahl der
          Angebote können in der Webadresse stehen. Diese Angaben können im Browserverlauf, in
          Serverprotokollen und in geteilten Links sichtbar sein.</p>
        <h3>Cookies und Browserspeicher</h3>
        <p>Die App setzt keine Werbe- oder Analyse-Cookies ein. Für die Navigation merkt sich der
          Browser die Scrollposition im Sitzungsspeicher (sessionStorage), in der Regel bis zum
          Schließen des Tabs. Für die Anbieteranmeldung speichert Supabase die Sitzung mit
          Benutzerinformationen und Zugangstokens im lokalen Speicher (localStorage). Diese Daten
          können nach dem Schließen des Browsers erhalten bleiben. Melden Sie sich auf gemeinsam
          genutzten Geräten ab. Sie können die Websitedaten auch im Browser löschen.</p>
        <p>Für technisch unbedingt erforderliche Zugriffe auf Ihr Gerät gilt{" "}
          <a href="https://www.gesetze-im-internet.de/ttdsg/__25.html" rel="noreferrer">§ 25 Abs. 2 Nr. 2 TDDDG</a>.
          Die Verarbeitung für die Navigation beruht auf Art. 6 Abs. 1 lit. f DSGVO
          (zuverlässige Bedienung), die für den Kontozugang auf Art. 6 Abs. 1 lit. b DSGVO.</p>
      </>
    ),
  },
  {
    id: "anfragen",
    title: "Anfragen und Antworten",
    content: (
      <>
        <p>Damit wir Ihre Anfrage vermitteln können, benötigt die App Ihren Namen, Ihre E-Mail-Adresse,
          Telefonnummer, den Zeitraum und mindestens ein Angebot. Ohne diese Angaben ist der Versand
          nicht möglich. Ein Konto ist freiwillig. Sind Sie angemeldet, speichern wir auch Ihre
          Benutzerkennung bei der Anfrage.</p>
        <p>Anlass, Gästezahl und Nachricht sind freiwillig. Bitte geben Sie keine sensiblen Daten
          wie Gesundheitsinformationen oder Angaben zur Religionszugehörigkeit an. Lassen Sie den
          Anlass im Zweifel offen.</p>
        <p><strong>Jeder ausgewählte Anbieter</strong> erhält per E-Mail Ihre Kontaktdaten, den Zeitraum,
          alle freiwilligen Angaben und die Auswahl seiner eigenen Leistungen. Im jeweiligen
          Anbieterpostfach speichern wir Kontaktdaten, Zeitraum und angefragte Leistungen.
          Die Anbieter nutzen die Angaben in eigener Verantwortung, um Ihnen zu antworten und
          einen möglichen Vertrag mit Ihnen abzuwickeln.</p>
        <p>Wir bestätigen den Eingang per E-Mail und speichern den Versandstatus. Die Anbieter
          entscheiden selbst über Ihre Anfrage. Wir speichern ihre Zu- oder Absage und informieren
          Sie bei einer Zusage per E-Mail über die Verfügbarkeit. Grundlage für die Vermittlung und
          die damit verbundene Kommunikation ist Art. 6 Abs. 1 lit. b DSGVO (Vertrag und auf Ihren
          Wunsch eingeleitete vorvertragliche Schritte).</p>
      </>
    ),
  },
  {
    id: "anbieter",
    title: "Anbieterkonto und Fotos",
    content: (
      <>
        <p>Für die Registrierung benötigen wir Ihren Anbieternamen, Ihre E-Mail-Adresse,
          Ihre Telefonnummer und ein Passwort.
          Straße, Postleitzahl und Ort sind freiwillig. Für die Anmeldung benötigen Sie Ihre
          E-Mail-Adresse und Ihr Passwort. Fehlen diese Angaben, ist die jeweilige Funktion nicht verfügbar.</p>
        <p>Wir verarbeiten Profil, Kontokennung, Anmeldedaten, Tarif und Angebote, um Ihren Zugang
          zu sichern, Anfragen zuzustellen und die Anzahl zulässiger Angebote und Fotos zu prüfen.
          Tarifwechsel können Sie per E-Mail anfragen. Die Abrechnung erfolgt außerhalb der App.
          Rechtsgrundlage für das Konto und die vereinbarten Leistungen ist Art. 6 Abs. 1 lit. b DSGVO.</p>
        <p>Bei sichtbaren Angeboten sind Anbietername, Ort, Beschreibung, Preise, Verfügbarkeitsdaten
          und Bilder öffentlich abrufbar. Ihr Browser verkleinert neue Fotos vor dem Hochladen.
          <strong> Auch bei ausgeblendeten Angeboten bleiben Fotos über den direkten Bildlink öffentlich.</strong>{" "}
          Laden Sie nur Bilder hoch, die Sie veröffentlichen dürfen. Um ein Foto zu entfernen,
          löschen Sie es im Angebot und speichern Sie die Änderung.</p>
      </>
    ),
  },
  {
    id: "quellen",
    title: "E-Mail und Datenquellen",
    content: (
      <>
        <p>Wenn Sie uns schreiben, verarbeiten wir Ihre Absenderadresse, den Inhalt, den Zeitpunkt
          und etwaige Anhänge. Bei Vertragsfragen und der Vorbereitung eines Vertrags gilt Art. 6
          Abs. 1 lit. b DSGVO. Andere Anliegen bearbeiten wir aus unserem berechtigten Interesse,
          Fragen zu beantworten und Probleme zu lösen (Art. 6 Abs. 1 lit. f DSGVO). Für gesetzliche
          Auskunfts- und Bearbeitungspflichten gilt Art. 6 Abs. 1 lit. c in Verbindung mit
          Art. 12 bis 22 DSGVO.</p>
        <p>Die meisten Angaben erhalten wir direkt von Ihnen oder Ihrem Browser. Anbieter übermitteln
          uns ihre Entscheidung zu Ihrer Anfrage. Wenn eine Organisation Sie als Kontakt nennt,
          erhalten wir von ihr etwa Ihren Namen, Ihre geschäftliche E-Mail-Adresse und Telefonnummer.
          Wir nutzen diese Angaben für die Abstimmung mit der Organisation und ihren Geschäftspartnern
          (berechtigtes Interesse nach Art. 6 Abs. 1 lit. f DSGVO).</p>
        <p>Falls Sie auf einem Katalogfoto zu sehen sind, stammt es vom jeweiligen Anbieter.
          Wenn Sie eine Veröffentlichung beanstanden möchten, schicken Sie uns bitte den Link
          zum Angebot oder Bild an {contact}.</p>
        <p>Bevor wir Ihre Daten für einen anderen Zweck verwenden, informieren wir Sie über
          diesen Zweck und die weiteren dafür maßgeblichen Umstände (Art. 13 Abs. 3 und
          Art. 14 Abs. 4 DSGVO).</p>
      </>
    ),
  },
  {
    id: "empfaenger",
    title: "Dienstleister und Drittländer",
    content: (
      <>
        <ul>
          <li><strong>Microsoft Azure</strong> stellt die Website und die Schnittstellen bereit.
            Eine Warteschlange nimmt die Anfrage samt Kontaktdaten und Angeboten für den Versand auf.
            Bei Fehlern kann der Versand erneut versucht werden. Diagnoseprotokolle können
            Anfragekennungen und Fehlermeldungen enthalten.</li>
          <li><strong>Supabase</strong> verarbeitet die Anmeldung, Konten, Tarife, Angebote, Fotos,
            Anfragen und Entscheidungen. Ihr Browser ruft Katalogdaten und Fotos direkt dort ab.</li>
          <li><strong>Bird</strong> verarbeitet für die Zustellung von Anfragen, Bestätigungen und
            Zusagen die E-Mail-Adressen, den jeweiligen Nachrichteninhalt und Versanddaten.</li>
          <li><strong>Externe Bilddienste</strong> können bei älteren Angeboten Bilder ausliefern.
            Dabei erhält der jeweilige Dienst insbesondere die IP-Adresse und die angeforderte
            Bildadresse. Das dient der Darstellung der Angebote (Art. 6 Abs. 1 lit. f DSGVO).</li>
        </ul>
        <h3>Schutz der Anfragen</h3>
        <p>Die Plattform ordnet die ausgewählten Angebote auf dem Server den Anbietern zu.
          Für den Zugriff auf das Postfach ist eine Anmeldung erforderlich. Zugriffsregeln
          beschränken die Ansicht auf die Anfragen des jeweiligen Anbieters. Die E-Mail-Kopien
          gehen an dessen hinterlegte Kontaktadresse.</p>
        <h3>Datenverarbeitung in den USA</h3>
        <p>Für ISEvents sind überwiegend Cloud-Standorte in den <strong>USA</strong> vorgesehen.
          Damit sollen personenbezogene Daten außerhalb des Europäischen Wirtschaftsraums (EWR)
          verarbeitet werden. Auch bei Wartung und Support sind Zugriffe aus Drittländern möglich.</p>
        <p>Der Angemessenheitsbeschluss der EU-Kommission zum{" "}
          <a href="https://eur-lex.europa.eu/eli/dec_impl/2023/1795/oj/deu" rel="noreferrer">EU-US Data Privacy Framework</a>{" "}
          (Art. 45 DSGVO) erfasst nur Übermittlungen an dafür zertifizierte US-Unternehmen im
          Geltungsbereich ihrer Zertifizierung. Für andere Empfänger kommen insbesondere
          EU-Standardvertragsklauseln mit einer Prüfung des Schutzniveaus und gegebenenfalls
          zusätzlichen Schutzmaßnahmen in Betracht (Art. 46 DSGVO).</p>
        <p><strong>Im Entwurf noch offen</strong> sind die konkrete Zuordnung der Standorte,
          Empfänger und Übermittlungsgrundlagen zu den einzelnen Diensten. Auskünfte und eine
          Kopie der jeweils eingesetzten Garantien können Sie über {contact} anfordern.</p>
      </>
    ),
  },
  {
    id: "speicherdauer",
    title: "Speicherung und Löschung",
    content: (
      <>
        <p>Für die Speicherdauer ist entscheidend, wie lange die Daten für den jeweiligen Zweck
          erforderlich sind. Die konkreten Löschfristen im laufenden Betrieb sind noch zu prüfen.</p>
        <ul>
          <li>Bei Anfragen und E-Mails kommt es darauf an, ob die Vermittlung abgeschlossen ist
            und noch Rückfragen oder offene Anliegen bestehen.</li>
          <li>Bei Profil und Tarif ist die Laufzeit des Anbieterkontos maßgeblich. Eine
            Kontolöschung können Sie über {contact} anfragen. Abmelden allein löscht das Konto nicht.</li>
          <li>Angebote und Fotos können Sie im Profil entfernen. Das Löschen der Bilddateien
            erfolgt getrennt vom Angebot. Bei Problemen melden Sie uns bitte den Bildlink.
            Bereits abgerufene Kopien können bis zu einem Jahr im Browsercache bleiben.</li>
          <li>Bei technischen Protokollen und fehlgeschlagenen Versandaufträgen kommt es auf
            die Fehlerbehebung und die Aufklärung möglicher Sicherheitsvorfälle an.
            Sicherungskopien unterliegen den jeweiligen Überschreibungszyklen.</li>
        </ul>
        <p>Für Unterlagen, die wir gesetzlich aufbewahren müssen, gilt die jeweilige gesetzliche
          Frist (Art. 6 Abs. 1 lit. c DSGVO). Zur Durchsetzung oder Abwehr konkreter Ansprüche
          können wir erforderliche Nachweise bis zur Verjährung oder zum Abschluss eines Verfahrens
          aufbewahren (Art. 6 Abs. 1 lit. f DSGVO). Für bereits zugestellte Nachrichten gelten
          zusätzlich die Löschregeln der jeweiligen Empfänger.</p>
      </>
    ),
  },
  {
    id: "rechte",
    title: "Ihre Rechte",
    content: (
      <>
        <ul>
          <li><strong>Auskunft und Kopie.</strong> Sie können erfragen, ob und wie wir Ihre Daten
            verarbeiten, und eine Kopie verlangen (Art. 15 DSGVO).</li>
          <li><strong>Berichtigung, Löschung und Einschränkung.</strong> Sie können falsche Angaben
            berichtigen, unvollständige ergänzen und unter den gesetzlichen Voraussetzungen Daten
            löschen oder ihre Nutzung einschränken lassen. Auf Wunsch nennen wir Ihnen die Empfänger,
            die wir über Änderungen informiert haben (Art. 16 bis 19 DSGVO).</li>
          <li><strong>Datenübertragbarkeit.</strong> Verarbeiten wir von Ihnen bereitgestellte Daten
            automatisiert auf Grundlage eines Vertrags oder einer Einwilligung, können Sie diese in
            einem gängigen, strukturierten und maschinenlesbaren Format erhalten oder, soweit technisch
            möglich, direkt übertragen lassen (Art. 20 DSGVO).</li>
          <li><strong>Widerruf.</strong> Eine erteilte Einwilligung können Sie jederzeit für die Zukunft
            widerrufen. Die Rechtmäßigkeit der bisherigen Verarbeitung bleibt unberührt
            (Art. 7 Abs. 3 DSGVO).</li>
        </ul>
        <p>ISEvents erstellt keine persönlichen Interessenprofile und trifft keine ausschließlich
          automatisierten Entscheidungen mit rechtlicher oder ähnlich erheblicher Wirkung
          (Art. 22 DSGVO). Welche Anbieter Ihre Anfrage erhalten, bestimmen Sie durch Ihre Auswahl.</p>
        <p>Schreiben Sie an {contact}. Die Bearbeitung ist grundsätzlich kostenlos. Bei begründeten
          Zweifeln an Ihrer Identität können wir weitere Angaben zur Prüfung benötigen. Wir antworten
          unverzüglich, spätestens innerhalb eines Monats. Bei komplexen oder zahlreichen Anträgen
          kann sich die Frist um bis zu zwei Monate verlängern. Darüber und über die Gründe informieren
          wir Sie innerhalb des ersten Monats.</p>
      </>
    ),
  },
  {
    id: "widerspruch",
    title: "Widerspruch und Beschwerde",
    content: (
      <>
        <div className="space-y-3 rounded-lg bg-tint p-5 text-navy sm:p-7">
          <h3>Ihr Widerspruchsrecht nach Art. 21 DSGVO</h3>
          <p>Verarbeiten wir Daten aufgrund berechtigter Interessen, können Sie aus Gründen Ihrer
            besonderen Situation jederzeit widersprechen. Schreiben Sie dazu an {contact}.</p>
          <p>Wir stellen diese Verarbeitung dann ein, außer wir können zwingende schutzwürdige Gründe
            nachweisen, die Ihre Interessen, Rechte und Freiheiten überwiegen, oder wir benötigen die
            Daten für die Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.</p>
          <p>Gegen Direktwerbung einschließlich damit verbundenem Profiling können Sie jederzeit
            ohne Angabe von Gründen widersprechen. Für diese Zwecke dürfen Ihre Daten dann nicht
            weiter verwendet werden.</p>
        </div>
        <h3>Beschwerde bei einer Aufsichtsbehörde</h3>
        <p>Wenn Sie einen Datenschutzverstoß vermuten, können Sie sich direkt an eine
          Datenschutzaufsichtsbehörde wenden, insbesondere an Ihrem gewöhnlichen Aufenthaltsort,
          Ihrem Arbeitsplatz oder am Ort des vermuteten Verstoßes (Art. 77 DSGVO). In Niedersachsen
          können Sie das{" "}
          <a href="https://www.lfd.niedersachsen.de/startseite/beschwerde/beschwerdeformular-191364.html" rel="noreferrer">
            Beschwerdeformular des Landesbeauftragten für den Datenschutz
          </a>{" "}nutzen. Der Rechtsweg bleibt Ihnen offen (Art. 79 DSGVO).</p>
      </>
    ),
  },
];

export function PrivacyPage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    // On a direct link the router can restore scrolling before this page has loaded.
    const target = document.getElementById(hash.slice(1));
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [hash]);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Datenschutzerklärung · ISEvents";
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <>
      <header id="oben" tabIndex={-1} className="border-b border-line">
        <div className="page-width flex flex-wrap items-center justify-between gap-3 py-5">
          <Link to="/"><img src="/images/isevents_logo.svg" width="132" alt="ISEvents" /></Link>
          <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-dark hover:underline print:hidden">
            <ArrowLeft size={18} aria-hidden="true" /> Zur Startseite
          </Link>
        </div>
      </header>
      <main>
        <div className="bg-surface">
          <div className="page-width py-9 md:py-14">
            <p className="flex flex-wrap items-center gap-3 text-sm text-copy">
              <strong className="rounded bg-brand-gold px-2 py-1 text-navy">Entwurf</strong>
              <time dateTime="2026-12-23">Stand 23. Dezember 2026</time>
            </p>
            <h1 className="my-4 text-[clamp(1.6rem,7.4vw,4rem)] leading-tight font-extrabold tracking-tight [overflow-wrap:anywhere]">
              Datenschutzerklärung<span className="text-brand-gold" aria-hidden="true">.</span>
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-copy">
              Sie können den Katalog ohne Konto durchsuchen. Erst beim Absenden Ihrer Anfrage
              erhalten die ausgewählten Anbieter Ihre Kontaktdaten.
            </p>
          </div>
        </div>
        <div className="page-width grid items-start gap-10 py-10 lg:grid-cols-[17rem_1fr] lg:gap-[7%] lg:py-16 print:block">
          <nav aria-label="Inhalt der Datenschutzerklärung" className="lg:sticky lg:top-6 lg:max-h-[90dvh] lg:overflow-auto print:hidden">
            <h2 className="mb-3 text-xl font-bold">Inhalt</h2>
            <ol className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map(({ id, title }, index) => (
                <li key={id} className="border-t border-line">
                  <Link to={`#${id}`} className="flex gap-3 py-3 hover:text-brand-dark hover:underline focus-visible:-outline-offset-4">
                    <span aria-hidden="true" className="font-bold text-brand-blue">{String(index + 1).padStart(2, "0")}</span>
                    {title}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
          <div className="max-w-[46rem] min-w-0 divide-y divide-line text-[1.0625rem] leading-relaxed text-copy [overflow-wrap:anywhere] [&_a]:text-brand-dark [&_a]:underline [&_a]:underline-offset-4 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-navy [&_strong]:text-navy [&_ul]:list-disc [&_ul]:space-y-3 [&_ul]:pl-5">
            {sections.map(({ id, title, content }) => (
              <section key={id} id={id} aria-labelledby={`title-${id}`} tabIndex={-1}
                className="scroll-mt-8 space-y-4 py-9 first:pt-0 last:pb-0">
                <h2 id={`title-${id}`} className="break-after-avoid text-2xl leading-tight font-extrabold text-navy sm:text-3xl">{title}</h2>
                {content}
              </section>
            ))}
          </div>
        </div>
      </main>
      <footer className="bg-navy text-white print:hidden">
        <div className="page-width flex flex-wrap items-center justify-between gap-4 py-7">
          <a href="https://eur-lex.europa.eu/eli/reg/2016/679/oj/deu" rel="noreferrer" className="underline underline-offset-4">
            Datenschutz-Grundverordnung (DSGVO)
          </a>
          <Link to="#oben" className="inline-flex items-center gap-2 hover:underline">
            Nach oben <ArrowUp size={18} aria-hidden="true" />
          </Link>
        </div>
      </footer>
    </>
  );
}
