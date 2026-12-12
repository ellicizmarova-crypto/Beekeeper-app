BeeKeeper – Unsere Bienenvölker

Dies ist ein Android-freundlicher PWA-Prototyp (Web-App), kein APK.

Enthalten:
- Gemeinsame Supabase-Anmeldung per E-Mail/Passwort
- Lokale Speicherung für neue Völker und Kontrollen
- Synchronisierung ausstehender Einträge bei bestehender Internetverbindung
- Service Worker für App-Shell/offline Wiederöffnung nach dem ersten Laden
- Inspektionsauswahl Elli/Nils

WICHTIG:
1. Auf einem HTTPS-Hosting veröffentlichen (z.B. Netlify oder Vercel).
2. In Supabase Auth E-Mail/Passwort aktivieren.
3. Beide Geräte melden sich mit demselben Konto an.
4. Für den ersten Einsatz muss die App einmal online geladen und angemeldet werden.
5. Das Supabase-Projekt muss die Tabellen colonies und inspections aus dem SQL-Schritt enthalten.

Der Publishable Key ist absichtlich im Frontend-Konfigurationsblock von app.js. Niemals einen Supabase Secret Key oder service_role Key in diese App eintragen.

Hinweis zum Datenmodell: Die vorhandenen RLS-Policies erlauben allen authentifizierten Konten Zugriff auf diese Tabellen. Für das geplante einzelne gemeinsame Login ist das passend, solange keine weiteren Nutzerkonten angelegt werden. Für öffentliche Nutzung sollte die Zugriffskontrolle enger gestaltet werden.

Offline-Grenze: bereits gespeicherte Daten und neue Einträge bleiben auf dem Gerät. Automatische Synchronisierung läuft, sobald das Gerät online ist und eine gültige Sitzung besteht. Bitte beide Geräte vor dem ersten Offline-Einsatz einmal online anmelden.
