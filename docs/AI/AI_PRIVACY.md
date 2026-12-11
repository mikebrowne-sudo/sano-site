# Sano AI: privacy policy amendment and privacy impact assessment

**Status:** draft for Mike's review, 2026-12-11. Nothing here has been published. The website's privacy text is unchanged.
**Scope:** Levels 1 and 2 only (voice-to-text, wording help, the read-only assistant). Level 3 is not built.
**Not legal advice.** This is an owner's assessment written from the actual implementation. Two points are marked for the lawyer.

---

## Part 1. Proposed privacy policy amendment

### Where the policy lives

The public privacy text is the "Privacy" panel on the Policies page (`src/components/PoliciesAccordion.tsx`). It is short: what is collected, how it is used, a paragraph on website analytics, a sentence that information is not sold or shared "except where required to deliver the service or by law", and how to ask for access or removal.

### What the current text does not cover

- It does not mention AI-assisted processing.
- It does not say that some information is handled by providers outside New Zealand. That is already true today without AI: the portal's hosting, email, text message and card payment providers are overseas companies.

### Proposed addition

Add one block, in the same style as the existing "Website analytics" block, directly after it.

> **AI-assisted tools**
>
> Our office team uses AI tools inside our booking system to help with everyday admin: turning spoken notes into text, tidying the wording of quotes and messages, and looking up job and invoice details. To do this, limited information such as a name, a property address, or job and invoice details is processed by OpenAI, a service provider based in the United States.
>
> OpenAI does not use this information to train its AI models. We do not use AI to make decisions about you, and a person at Sano checks anything AI has helped to write before it is sent.

### Suggested second addition (optional, recommended)

Replace the existing sentence "We do not sell or share your information with third parties, except where required to deliver the service or by law." with:

> We do not sell your information. We share it only with the service providers we rely on to deliver the service (for example hosting, email, text messaging, card payments and the AI tools described above) and where the law requires it. Some of these providers store or process information outside New Zealand.

This is more accurate than the current sentence and covers AI and the existing providers together.

### Notes on the wording

- "does not use this information to train its AI models" reflects OpenAI's published API terms as read on 2026-12-11. Re-check before publishing (action A2 below).
- The text does not promise that OpenAI keeps nothing. It keeps some text for up to 30 days (see the assessment). Do not add "not stored" or "deleted immediately".
- "a person at Sano checks anything AI has helped to write before it is sent" is true by design: the tools only change text on screen, and nothing is saved or sent without the user doing so.
- If cleaners are later given the tools, they should be told directly as well (action A6). The public policy is written for customers.

---

## Part 2. Privacy impact assessment

### 1. What is being introduced

Three optional tools in the staff portal, off by default:

| Tool | What it does |
|---|---|
| Voice-to-text | The user taps a microphone, speaks, and the words are added to the text box they are editing. |
| Wording help | The user taps a sparkle and the text already in the box is rewritten for its purpose (a quote's scope of work, a job brief, an email, internal notes). |
| Read-only assistant | The user asks a question in plain words and gets a short answer from the portal's own records, with links. It cannot change, send or delete anything. |

**Purpose:** less typing and less hunting through screens for the two office staff. It is not used to make or support decisions about any person.

### 2. Who can use it

| Login | Voice and wording | Assistant |
|---|---|---|
| Mike, Carol (administrators) | Yes, when switched on | Yes, when switched on |
| Cleaners | Only if a separate switch is turned on, and only on their own job notes | No |
| Accountants, clients, the public | No | No |

Access is checked on the server for every request.

### 3. What information goes to OpenAI

| Tool | Sent | Whose information it can include |
|---|---|---|
| Voice-to-text | The recording, and a fixed list of Auckland place names and cleaning terms used as a spelling aid (no personal information). | Whatever the user says: typically a customer's name, address, and details of a job. The user's own voice. |
| Wording help | The text in that one field, with fixed instructions. | Whatever the user typed: typically customer names, addresses, prices, scope of work. |
| Assistant | The question, up to the last eight turns of the conversation, and the results of the lookups it needed. | Customer and company names; service addresses; job, quote and invoice numbers, titles, dates, statuses and amounts; the first part of a job description, quote scope or invoice description; the name of the cleaner assigned to a job. |

**Not sent by the assistant, by design:** email addresses, phone numbers, customer or job notes, access instructions, alarm or lockbox details, bank details, tax numbers, pay rates, payroll, and anything about applicants.

**A limit of that design:** job descriptions, quote scopes and invoice descriptions are free text. If staff have typed a phone number or a door code into one of those, the assistant could send it. Voice-to-text and wording help send whatever the user chooses to dictate or tidy.

Health information is not collected by the portal and none is expected. The tools are not offered on fields meant for access codes, bank or tax details.

### 4. Where it goes and how long it is kept

| | Sano | OpenAI (their published API terms, read 2026-12-11) |
|---|---|---|
| Recordings | Held in memory for one request, then discarded. Never written to the database, storage or logs. | The transcription service is listed with no retention for abuse monitoring. |
| Text sent for wording help | Not stored. | May be kept in abuse-monitoring logs for up to 30 days. |
| Assistant questions, answers and lookup results | Not stored. The conversation lives in the browser tab and is gone on reload. | May be kept in abuse-monitoring logs for up to 30 days. |
| Training | n/a | API data is not used to train models unless the customer opts in. Sano has not opted in. |
| Longer retention | n/a | Possible where the law requires it, or to investigate serious misuse. |
| Location | Database in Sydney. | United States. There is no New Zealand region. Regional processing exists for some countries but needs an arrangement with OpenAI's sales team. |

Sano's usage log records, for each request: the user, the time, which tool, the kind of field, the model, sizes, estimated cost and whether it worked. It holds no text and no audio. Only administrators can read it.

"Zero data retention" is available from OpenAI on application. It is not in place.

### 5. Assessment against the Privacy Act 2020 principles

| Principle | Position |
|---|---|
| 1. Purpose of collection | No new information is collected from customers. Existing information is processed for the purposes it was collected for: managing bookings and communicating. |
| 3. Telling people | The current policy does not mention AI or overseas providers. **Gap.** Closed by the amendment in Part 1. |
| 5. Security | The key is held on the server only and the live site ignores any key until deliberately enabled. Requests are limited by role, by rate and by a monthly budget. The assistant can only read, and only what the signed-in user could already open. Test and production are separated. |
| 8. Accuracy | AI output can be wrong. Wording help changes only the text on screen, flags lost or invented facts, and offers "Restore original". The assistant answers only from portal records and says when it cannot find something. A person reviews everything before it is saved or sent. |
| 9. Retention | Sano keeps nothing new. OpenAI keeps some text for up to 30 days. Acceptable for this purpose; zero retention can be requested later. |
| 10 and 11. Use and disclosure | Use is within the original purpose. See principle 12 for the provider. |
| 12. Disclosure overseas | Information is processed in the United States. **For the lawyer:** whether OpenAI is acting as Sano's agent under section 11 of the Act (in which case this is not a "disclosure" and principle 12 does not apply), given that it keeps abuse-monitoring logs for its own safety purposes. If principle 12 does apply, the usual basis would be that OpenAI is bound by its data processing addendum to protect the information, so confirm that the addendum gives comparable safeguards. |
| 13. Unique identifiers | None assigned or sent. |
| Automated decisions | None. The tools draft and look up. They do not decide anything about a person. |

### 6. Risks and what is in place

| Risk | Likelihood | In place | What remains |
|---|---|---|---|
| A user dictates or tidies something sensitive (a door code, bank details). | Low to medium | The tools are not offered on access, bank or tax fields. | A user can type anything into a notes box. Tell users (action A5). |
| Free text in a job or quote carries a phone number or code to the assistant. | Low | Notes and access fields are never sent; descriptions are cut to a few hundred characters. | Possible in principle. |
| The provider keeps or misuses the information. | Low | Published terms: no training, 30-day limit on logs. | Depends on the provider keeping to its terms. Accept the addendum (A1). |
| The key is exposed. | Low | Server-only, secret in Netlify, separate keys for test and production, spend limits at OpenAI, the live site ignores a key unless enabled. | A leaked key allows spend up to the limit; it does not give access to Sano's data. |
| Someone sees information they should not through the assistant. | Low | Administrators only; lookups run with the user's own database access; no pay, bank or contact details returned. | None identified. |
| A wrong AI answer is acted on. | Medium | Answers come only from portal records, with links to check them; nothing is sent or saved automatically. | Users must still read before relying on it. |
| A cleaner's name is sent to OpenAI when the assistant lists who is booked on a job. | Certain when that question is asked | Name only. No contact, pay or personal details. | Cleaners are not currently told. Cover in the note to staff (A6), or ask for the name to be left out. |
| An instruction hidden in a customer's text makes the AI do something. | Low | Text is treated as data; there is no action the AI could take; tested. | None identified. |
| Customers are not aware AI is used. | Certain until the policy changes | — | Publish the amendment (A3). |

### 7. Conclusion

The privacy impact is low. No new information is collected, nothing new is stored by Sano, no decisions are automated, and use is limited to two office staff. The two things that change are that some existing customer information is processed by a provider in the United States, and that the provider keeps some of it for up to 30 days. Both are reasonable for the purpose provided customers are told and the provider's addendum is accepted.

Recommended to proceed once actions A1 to A5 are done.

### 8. Actions

| # | Action | Who | When |
|---|---|---|---|
| A1 | Accept OpenAI's data processing addendum on the production organisation. | Mike | Before go-live |
| A2 | Re-read OpenAI's "Your data" page and confirm the retention and training terms in section 4 still hold. | Mike or Claude | Before go-live |
| A3 | Approve and publish the privacy policy amendment (Part 1). | Mike | Before go-live |
| A4 | Ask the lawyer the principle 12 question in section 5. | Mike | Before go-live, or accept the risk and note it |
| A5 | Tell Carol: do not dictate or paste door codes, alarm codes, bank details or health information and then use the AI buttons on it. | Mike | At go-live |
| A6 | Before cleaners are given the tools, or if Mike prefers before go-live: tell them their name may appear in AI-assisted lookups and that anything they dictate is processed by an overseas provider. | Mike | Before the "Contractors" switch |
| A7 | Decide whether to apply to OpenAI for zero data retention. | Mike | Optional |
| A8 | Review this assessment if the tools are extended (more fields, more lookups, Level 3) or the provider changes. | Claude | On change |

### 9. Decision

| | |
|---|---|
| Reviewed by | |
| Date | |
| Decision | Proceed / proceed with changes / do not proceed |
| Notes | |
