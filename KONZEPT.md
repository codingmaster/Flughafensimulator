# Flughafensimulator – Spielkonzept

## Vision
Ein 3D-Spiel, das vier Kernmechaniken zu einem geschlossenen Kreislauf verbindet:
**Flugzeug bauen → Fluggäste abfertigen → selbst in 3D fliegen → Geld verdienen → ausbauen.**

---

## Die 4 Kernbereiche

1. **Flugzeugbau aus Einzelteilen (Hangar)**
   - Modulare Teile: Rumpf (klein/mittel/groß), Tragflächen, Triebwerke (Propeller, Jet, Elektro), Fahrwerk, Tank, Cockpit sowie Sitze/Frachtraum.
   - Echte Auswirkungen auf Geschwindigkeit, Reichweite, Kapazität, Startbahnlänge und Kerosinverbrauch.
   - Anpassbare Optik: Lackierung, Name und Logo.

2. **Fluggaststrom verwalten & leiten (Terminal)**
   - Kette: Ankunft → Check-in → Sicherheitskontrolle → Wartebereich / Shops → Gate → Boarding.
   - Engpässe werden sichtbar (Warteschlangen, Zufriedenheit).
   - Ausbau durch Platzieren/Upgraden von Schaltern, Scannern, Sitzbänken und Shops.

3. **Wirtschaft & Geld verdienen**
   - Einnahmen: Tickets, Frachtaufträge, VIP-Flüge, Shops/Cafés im Terminal.
   - Ausgaben: Flugzeugteile, Kerosin, Landegebühren, Wartung, Personal.

4. **3D-Flug zwischen Städten**
   - Stilisierte Welt mit mehreren Städten (unterschiedliche Entfernungen & Ticketpreise).
   - Start, Flug (inkl. Checkpoints/Wetter), Landung.
   - Später optional: Piloten anstellen (Autopilot für Routineflüge).

---

## Weitere Ideen (für spätere Versionen)
- **Wetter & Tag/Nacht-Wechsel** (Nebel, Seitenwind, Gewitter, Verspätungen)
- **Zufällige Ereignisse** (VIP-Eilaufträge, Wartungsprobleme, Großveranstaltungen)
- **Sterne-Bewertung / Passagier-Zufriedenheit**
- **Komfort- vs. Fracht-Konfiguration** beim Flugzeugbau
- **Außen- & Cockpit-Kamera** beim Fliegen

---

## Entwicklungsplan (Klein starten!)

### Phase 1 – Kleines MVP (Browser, 3D Low-Poly mit Three.js)
- Einfacher **Hangar**: Ein Flugzeug aus wenigen Grundteilen zusammenbauen (z. B. Rumpf, Flügel, Triebwerk, Heck).
- **2 Städte** in einer einfachen 3D-Landschaft (Startbahn A ↔ Startbahn B).
- **Arcade-Flugsteuerung**: Starten, fliegen, landen, Geld für den Flug kassieren.
- Ziel: Schnell ein spürbares, spaßiges Grundgerüst haben.

### Phase 2 – Terminal & Fluggaststrom (simpel)
- Kleines 3D- oder Draufsicht-Terminal mit Check-in, Sicherheitskontrolle und Gate.
- Einfache Passagiere (Low-Poly-Figuren), die von Station zu Station laufen.
- Mit verdientem Geld neue Schalter/Bänke kaufen und mehr Passagiere abfertigen.

### Phase 3 – Wirtschaft & Wachstum
- Mehr Flugzeugteile (mit echten Stats & Kosten), mehr Städte (4–6), Treibstoff & Wartung.
- Zufriedenheits-System (Sterne), bessere Ticketpreise, Fracht/VIP-Aufträge.

### Phase 4 – Feinschliff & Extra-Ideen
- Wetter, Tag/Nacht, Soundeffekte, Lackierungen, Pilot-Automation (Flüge simulieren lassen).

---

## Offene Entscheidungen
- **Plattform/Engine:** Browser (HTML/JS + Three.js) oder Engine (Godot/Unity)?
- **Steuerung:** Arcade (einfach) oder realistischer?
- **Erster Schritt:** Mit Phase 1 (Bauen + Fliegen) oder direkt mit Terminal starten?
