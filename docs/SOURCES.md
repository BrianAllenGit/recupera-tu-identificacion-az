# Sources and how each fact was checked (2026-11-30)

| Fact on the page | Source | How checked |
|---|---|---|
| Free to client, services, Phoenix address and hours, "first come first serve", limits of its role | https://homelessidproject.org/i-need-help/ | read rendered page (Brave headless), curl 200 |
| Phone (602) 223-3427 Phoenix, (520) 739-3165 Tucson | https://www.homelessidproject.org/contact-us/ | read rendered page, curl 200 |
| Other locations and days | https://www.homelessidproject.org/id-service-locations/ | read rendered page, curl 200 |
| 211: dial 2-1-1, 9 AM to 7 PM seven days, English and Spanish, option 2 for Spanish, 877-211-8661 | https://211arizona.org | curl 200, text contains each |
| ID fee exemptions, P.O. box, 16+ no signature, "presence authorized" quote | https://www.azleg.gov/ars/28/03165.htm | curl 200, text read verbatim |
| $12 fee | https://www.law.cornell.edu/regulations/arizona/Ariz-Admin-Code-SS-R17-4-409 | curl 200, text contains "$12 fee" |
| SB 1209 (2026) is a bill, not confirmed law | https://www.azleg.gov/legtext/57leg/2R/bills/SB1209S.htm | curl 200, engrossed text only; enactment NOT confirmed |
| Birth certificate $20, who may order, by mail steps, VitalChek, translation rule, hours, phones, address | https://www.azdhs.gov/policy-intergovernmental-affairs/vital-records/index.php (sections #birth-certificates-apply, #birth-certificates-who-can-obtain, #fee-schedule) | read rendered sections (Brave headless) |
| Other-state offices | https://www.cdc.gov/nchs/w2w/index.htm | curl 200; page says last reviewed Aug 15, 2022 |

## Not verified
- ADOT pages (azdot.gov) return 403 to curl, WebFetch and headless Brave. The ADOT link comes from a search result and could not be opened. The page does not copy ADOT's accepted-papers list or its current fee page, and says so.
- Whether SB 1209 became law.
- The Spanish ADHS request form link (the page says the form has a Spanish version; we link the ADHS page instead).
- Homeless ID Project claim of birth certificates from all 50 states: seen on its home page, not on the pages above.
