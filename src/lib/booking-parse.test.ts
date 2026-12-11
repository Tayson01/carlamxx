import { describe, expect, it } from "vitest";
import { parseRoomTable } from "./booking-parse";

const md = `| Unterkunftstyp | Preis | Optionen | Auswählen |
| --- | --- | --- | --- |
| [Deluxe Doppel- oder Zweibettzimmer](https://x#RD1)<br>Nur noch 2 verfügbar<br>18 m²<br>Anzahl Gäste:<br>2 Erwachsene<br>- 1 Doppelbett<br>Schallisolierung<br>Kostenfreies WLAN | € 120<br>Inkl. Steuern | Flexibel<br>### Mahlzeiten<br>Keine Mahlzeiten.<br>### Stornierung<br>**Kostenfreie Stornierung** vor dem 11. Dezember<br>### Vorauszahlung<br>**Online bezahlen** | 0<br>1 |`;

describe("parseRoomTable", () => {
  it("reads rooms left, size, beds and facilities without prices", () => {
    const [r] = parseRoomTable(md);
    expect(r).toMatchObject({ name: "Deluxe Doppel- oder Zweibettzimmer", roomsLeft: 2, sizeM2: 18, maxAdults: 2, beds: "1 Doppelbett", facilities: ["Schallisolierung", "Kostenfreies WLAN"] });
    expect(r!.options[0]).toMatchObject({ policy: "Flexibel", payment: "Online bezahlen" });
    expect(JSON.stringify(r)).not.toContain("€");
  });
});
