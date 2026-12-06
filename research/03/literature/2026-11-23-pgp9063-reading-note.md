# PGP 9063: an Aden account with storage and care costs (reading note)

23 November 2026. [Research index](README.md) · [Current document requests](document-requests.md).

This note was written while drafting the Monsoon Navigator depth-and-liquidity pre-registration (`research/03/pre-registrations/2026-11-23-depth-liquidity.md`). It records one source that the draft uses as motivation only. It supplies no game parameter. The owner has decided not to report the discrepancies below to the Princeton Geniza Project from this repository.

## Record

| Field | Value |
| --- | --- |
| PGP ID | 9063, <https://geniza.princeton.edu/documents/9063/> (opened 2026-11-23) |
| Shelfmark | Cambridge University Library, T-S J1.53 (recto) |
| Type and date | Account (list or table), Judaeo-Arabic, c. 1134 |
| Parties | Khalaf b. Isaac b. Bundār, in Aden, writing for Ḥalfon b. Netanel ha-Levi, in Bharuch. The English description names Bharuch; the Places field and the Hebrew description give only "India" |
| Edition | Goitein, Friedman and Ashur, *India Book* IV, as cited on the record. The volume was not checked |
| Translations | English digital translation by Marina Rustow; Hebrew translation by the editors |
| Reading status | **Relevant translation passages read; manuscript not independently translated.** Read: English translation, Judaeo-Arabic transcription, and Hebrew translation of recto lines 5–9 (follow-up below); English translation recto lines 15–35; transcription and Hebrew translation of lines 17 and 33. Not read: the rest of the transcription and Hebrew, the verso, the edition's commentary, and the companion letter the record says it was sent with (IV, 21) |

## What it supports for Monsoon Navigator

- **Storage and care costs:**
  - warehouse rent, 1½ dinar, and mats for the warehouse, ¼ dinar (line 26);
  - airing out textiles: 2 dinars for the burds and 1 for the fūṭas (line 27).
- **Transaction costs:**
  - customs (lines 18–21);
  - cargo registration fees: 1 dinar for the pepper and 1 dinar less ⅙ for the bales of cloth (line 28);
  - brokerage and weighing for the pepper (line 29);
  - polishing and packing coral, and its transport (lines 29–30).
- **Goods remaining at the time of the account:** two burds, 17 khamāsiyyas of musk, and the pepper "with your servant" (lines 34–35).
- "Carried over" (lines 33–34) refers to the **credit balance**, not to the goods.

## What it does not support

- **Rates for depth/liquidity modelling.** Lines 15–35 give annual totals without a rate per month or per tonne to divide by. Separately, recto lines 5–7 do give pepper quantities and per-bahār valuations (see the dated follow-up below). Those lines still supply no storage, capacity, recovery or settlement rate for the depth-and-liquidity pre-registration.
- **Market behaviour.** Nothing on market capacity, price impact, recovery of demand, or settlement delay.
- **Unsold goods.** It doesn't say why goods remained: unsold, held back, or awaiting shipment.
- **Generalisation.** It is one account by one agent in one port (Aden, 1130s). It describes neither the game's other ports nor its period.
- **Currency.** Dinar amounts can't be converted into the game's D.

## Discrepancies in the English translation

On the record as read, two numerals in the English translation disagree with both the Judaeo-Arabic transcription and the Hebrew translation:

| Line | English | Transcription | Hebrew |
| --- | --- | --- | --- |
| 17 (total credits) | 1,496 dinars 17 qīrāṭs | "one thousand four hundred and sixty-nine", 17 qīrāṭs | 1,469 dinars 17 qīrāṭs |
| 33 (remaining to his credit) | 1,760 dinars 13 qīrāṭs | "one hundred sixty-seven", 13 qīrāṭs | 167 dinars 13 qīrāṭs |

**The arithmetic confirms the transcription.** With 24 qīrāṭs to the dinar, and the line 32 total of 1,302⅙ = 1,302 4/24:

- 1,469 17/24 − 1,302 4/24 = 167 13/24, the line 33 balance in the transcription and the Hebrew.
- With the English line 17 figure, 1,496 17/24 − 1,302 4/24 = 194 13/24, which matches neither 167 nor 1,760.

The English figures read as transcription slips. This affects no use of the source in this repository.

## Follow-up, 6 December 2026 — Aden price examples (lines 5–9)

Recto lines 5–9 were checked across Marina Rustow's English translation, the Judaeo-Arabic transcription, and the Hebrew translation, together with the PGP catalogue description (lines 5–9 themselves say only "dinar"; the catalogue description supplies "Malikī"):

- **Line 5:** credit for `6 bahār` of pepper at `37` dinars per bahār (`222` dinars).
- **Line 6:** credit for `6 bahārs and 166 raṭls` of pepper after a discount (Goitein) / weight reduction (Friedman), at `36` dinars per bahār (`236` dinars).
- **Line 7:** credit for `10 bahārs` of pepper — the English translation reads `307` dinars, whereas both the Judaeo-Arabic transcription and the Hebrew translation read **`370`** dinars. The catalogue summary ("pepper (828 out of 1469 dinars)") equals `222 + 236 + 370`, confirming `370`. Thus the account records **three** pepper valuations around `36–37` dinars per bahār (not two).
- **Line 9:** credit for `31 fūṭas` — `15` dinars and `19 qīrāṭs`.

These are observations from one merchant's account in Aden around 1134. They supply no conversion to game `D` or paired Calicut price. Any future Week 3 UI exhibit rebuilt upstream from `Antooooon125/Week3-monsoon-navigator#15` on top of `6144915` must keep these original quantities and units (never paraphrasing them as game "lots") and must not link the unregistered Pamuk DOI (`projects/03/index.html` is generated upstream and is left untouched here).

### Comparative limits (not conversions)

- **Pamuk (2004):** See the dedicated [Pamuk reading note](2026-11-24-pamuk-2004-reading-note.md) (`AGENTS.md` Rule 8 — one home per document), which records the methodological scope, unregistered DOI (404), and working Cambridge Core URL.
- **Duarte Barbosa (1518 / Stanley 1866):** *A Description of the Coasts of East Africa and Malabar in the Beginning of the Sixteenth Century*, trans. Henry E. J. Stanley (Hakluyt Society, 1866), around pp. 370–371 ([readable text](https://www.victoriainstitutions.com/books/read.php?book=barbosa); pepper passage read in PR #35), reports `200–230 fanoes` per bahal in Calicut and lists export duty separately. This early-sixteenth-century quotation is a later comparison outside the game's composite c. 1000–1450 setting.
