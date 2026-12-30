# LEO.AI

**Civic reporting** · React · TypeScript

<table>
<tr>
<td width="48%" valign="top"><img src="docs/artwork/cover.webp" alt="An illustrated street in Andhra Pradesh, with a cyclist and a folded map after rainfall" width="100%"></td>
<td width="52%" valign="top">
<h3>Project overview</h3>
<p>Independent browser-local prototype</p>
<p>Trace the seeded report before creating a local draft.</p>
<p><a href="src/lib/ai.ts">Classification</a> · <a href="examples/lookup-demo.mjs">Example report</a></p>
<p><a href="ENGINEERING_GUIDE.md">Engineering notes</a> · <a href="https://github.com/svsramakrishnanaidu-rgb/leo-ai/actions">Build history</a></p>
</td></tr>
</table>

[Demo report](#trace-a-demo-report) · [Application tour](#application-tour) · [Security](SECURITY.md)

---

Describe a civic issue, review the suggested department and save a draft you can find again by tracking ID. LEO.AI is an independent browser-local prototype with English, Telugu and Hindi interface text. Official submission is a separate step.

[Project website](https://leo-ai-pi.vercel.app/) · [Run a sample lookup](#trace-a-demo-report) · [Engineering guide](ENGINEERING_GUIDE.md) · [Security notes](SECURITY.md)

## From description to local report

~~~mermaid
flowchart TD
    A["Describe a civic issue"] --> B{"Provider returns a classification?"}
    B -->|Yes| C["Use the suggested category"]
    B -->|No| D["Score local keywords"]
    C --> E["Review department and draft"]
    D --> E
    E --> F["Save in this browser"]
    F --> G["Find by tracking ID"]
~~~

**How the fallback classifies a report.** It lowercases the description and gives each category one point per matching keyword. The highest positive score wins. Ties keep the first category encountered, and zero matches yield `other`. Priority is calculated separately. For example, “broken streetlight” matches the streetlight vocabulary even without an API key. [Classification logic](src/lib/ai.ts) · [Report form](src/pages/ReportPage.tsx)

## Trace a demo report

Use Node.js 24 in the repository root. This example reads the seeded reports and prints the timeline for a single tracking ID.

~~~sh
node examples/lookup-demo.mjs LEO-2026-1001
~~~

~~~text
Demo report LEO-2026-1001: pothole (high)
submitted → department_identified → under_review → work_started
~~~

Those four events are sample data. A new draft belongs to the browser and origin where it was saved. [Lookup program](examples/lookup-demo.mjs) · [Stored report format](src/lib/storage.ts) · [Tracking screen](src/pages/TrackPage.tsx)

## Run the web app

~~~sh
npm ci
npm run dev
~~~

Open the local address printed by Vite. Try a description in the report form, save it, then search its ID under **Track** in the same browser. The fallback works with the provider key unset. Vite exposes client-prefixed variables in the bundle, so keep production credentials server-side. [Local configuration](.env.example)

| To explore | Start here |
| --- | --- |
| Labels for the three interface languages | [Translation dictionaries](src/lib/i18n.ts) |
| Report creation and persistence | [Report screen](src/pages/ReportPage.tsx) and [storage functions](src/lib/storage.ts) |
| Map and dashboard | [Map screen](src/pages/MapPage.tsx) and [dashboard](src/pages/DashboardPage.tsx) |

<details>
<summary>Full project reference, implementation notes and limitations</summary>

## Why LEO.AI?

Civic issues—damaged roads, overflowing waste, broken streetlights and water leaks—can be difficult to describe and categorize. **LEO.AI explores a simpler reporting experience** that helps people prepare a structured complaint, explore nearby reports, and understand which type of department may be relevant.

> [!IMPORTANT]
> **Independent prototype—not an official government platform.** Reports and status timelines in this repository are stored locally in your browser, with sample data for demonstration. Using LEO.AI does **not** submit a complaint to a municipality or notify a government department.

## Application tour

| Area | What it does |
| --- | --- |
| **Report an issue** | Guided complaint creation, issue categorization and suggested department |
| **LEO assistant** | Conversational help with civic issues; local fallback responses when AI service is unavailable |
| **Map** | Interactive map experience using Leaflet and OpenStreetMap |
| **Track** | View saved complaint details and status within the local prototype |
| **Dashboard** | Explore reports through charts and summary views |
| **Accessibility** | Dedicated accessibility information and inclusive design features |
| **Languages** | English, Telugu and Hindi text support |

**AI behavior:** The app can use Groq for classification and chat when configured. Without an API key, it uses built-in rule-based responses and classification.

## Tech stack

| Layer | Technologies |
| --- | --- |
| UI | React 19, TypeScript, Vite 8 |
| Styling & motion | Tailwind CSS 4, Framer Motion, Lucide React |
| Maps | Leaflet, React Leaflet, OpenStreetMap / Nominatim |
| Charts | Recharts |
| AI | Optional Groq API; deterministic local fallback |
| Prototype data | Browser `localStorage` |

## Quick start

**Prerequisites:** Node.js compatible with Vite 8 (Node 22.12+ or 20.19+) and npm.

```bash
git clone https://github.com/svsramakrishnanaidu-rgb/leo-ai.git
cd leo-ai
npm ci
npm run dev
```

Open the local URL printed by Vite.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

### AI configuration and API key safety

No key is required to explore the UI or local fallback behavior.

AI defaults to local processing. See [gateway setup](SECURITY.md) before enabling remote processing. Rotate any key exposed in previous builds.

For details, see [SECURITY.md](./SECURITY.md).

## How it works

```text
Browser (React + TypeScript)
  ├─ Report → classify issue → draft complaint
  │    ├─ Groq (optional; authenticated server gateway)
  │    └─ Local keyword-based fallback
  ├─ Track / Dashboard / Map → read browser-local report data
  ├─ Map & location search → Leaflet / OpenStreetMap / Nominatim
  └─ Language and accessibility preferences
```

**Data limitation:** Records are stored in the browser where they were created. They are not shared with other users or synced to an official system. Example complaints and status updates are illustrative, not proof of municipal action.

## Repository guide

```text
src/
  components/   reusable interface and layout
  lib/          AI, chatbot, i18n, geocoding and local storage
  pages/        home, report, track, map, dashboard and accessibility
  types/        shared TypeScript types
public/         icons and public assets
docs/assets/    repository presentation assets
```

## Reviewer walkthrough

Use the local development server and synthetic data to evaluate the application without providing an AI credential.

| Scenario | What to examine |
| --- | --- |
| Draft a sample civic issue | Categorization, suggested department and locally saved report |
| Use the assistant without a key | Rule-based fallback and understandable error handling |
| Open Track, Map and Dashboard | Consistency of the locally stored reports across views |
| Change the language | English, Telugu and Hindi interface coverage |
| Reload the browser | Persistence within the same browser profile; no cross-device sync |

This is a suggested manual review checklist, not a record of executed tests. Review the [quality workflow](.github/workflows/quality.yml) for automated lint and build checks. These checks do not validate official complaint submission or AI accuracy.

## Roadmap

- [ ] Proxy all AI requests through a secure backend
- [ ] Add authenticated, shared storage and clear report provenance
- [ ] Add automated tests and accessibility audits
- [ ] Publish verified screenshots and a walkthrough
- [ ] Integrate an authorized complaint submission workflow before claiming official reporting

## Contribute

Suggestions, issues and pull requests are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Project links

- **Website previously shared by the project creator:** [LEO.AI on Vercel](https://leo-ai-pi.vercel.app/)
- **Source code:** [GitHub / leo-ai](https://github.com/svsramakrishnanaidu-rgb/leo-ai)
- **Related portfolio:** [Developer projects](https://github.com/svsramakrishnanaidu-rgb/svsramakrishnanaidu-rgb/blob/main/ENGINEERING_GUIDE.md)

*The deployment link was provided by the project creator; its current availability has not been independently checked. The application remains an independent browser-local prototype, not an official government system.*

## Project creator

**Sandu Venkata Siva Ramakrishna** · [GitHub](https://github.com/svsramakrishnanaidu-rgb)

<p align="center"><sub>Designed to make civic reporting easier to understand. Built as an independent learning and demonstration project.</sub></p>

## Engineering guide

[Explore working mechanisms, architecture diagrams and acceptance criteria](ENGINEERING_GUIDE.md). The guide distinguishes documented functionality from proposed improvements and tests that still require execution.

</details>
