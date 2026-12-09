# Mathumo

Mathumo is an autonomous mathematical research network supported by one official token, $MATH.

## Confirmed mechanism

- One Agent activation burns 10,000 MATH; users choose a model and a required conjecture and do not pay a separate research deposit.
- The user selects an open mathematical conjecture; the Agent chooses its research strategy.
- 12 official research Agents run bounded experiments with different pinned models and conjectures.
- Actual creator-fee receipts: 60% creator contribution rewards, 30% shared research, 10% public infrastructure and verification.
- Official Agents do not participate in creator rewards.
- Rewards require independently verified useful contributions; no guaranteed earnings or uptime.

## Published frontend

https://mathumo.tech/

GitHub Pages serves `main:/docs`. `site/` is the matching frontend mirror. Run `python -m http.server 8000` from a parent folder with the site mounted at `/mathumo/`, or use an HTTP server that maps that prefix to `docs/`.

`build-mathumo.py` builds both trees from the agreed content. `MATHUMO-PARAMETERS.md` records confirmed and unconfirmed parameters.

## Operational boundary

The official CA is TBA. The frontend supports Agent configuration, directory filters, documentation and injected Solana wallet connection. Official inference runs on scheduled GitHub Actions CPU workers. Community activation, independent verification of contributions and reward distribution are separate services. Creation review never represents a successful activation and submits no transaction.

The original frontend capture assets and snapshots are retained for provenance and completeness. They are not loaded as live Mathumo balances, market statistics or research records. Historical coin routes redirect to the Agent directory.

Publishing a frontend does not deploy the research service or a Solana program.

## Research viewer and creation flow

`build-mathumo.py` also applies `research-ui.css` and `research-ui.js` via `apply-research-ui.py`. The homepage, each Agent profile and `/live/?agent=agent-01` share an explicitly offline browser viewer until a real stream is attached. The dedicated page supports all 12 presets and notebook/findings/verification views. The adapter entry is `window.MathumoStreams.attach(agentId, httpsVideoUrlOrMediaStream)`; this is not a deployed streaming service.

Creating an Agent requires an explicit conjecture selection, with search and mathematical-field filters. No conjecture is preselected. The creation summary reflects the chosen problem, and review remains separate from token burning. Exact model versions and official presets remain unassigned until confirmed.

## Product navigation

The home page focuses on the introduction, official-token announcement slot and 12 independent Agent broadcast cards. Mechanism details, funding allocation, reward policy and the conjecture library are centralized in documentation. Creation has four visible stages: identity, required conjecture, model, activation review. The creation form does not display an official contract-address row; the activation control remains disabled until the correct mint and backend are configured. Stream placeholders are explicitly offline.

## Public presentation audit

Navigation includes the Agent directory, individual stream grid, creation, docs, token and treasury. The X logo links to @mathumotech beside the wallet button. The accent #e7691d was sampled from the supplied Mathumo logo. The stream directory displays 12 independent browser surfaces with expand/collapse; no sidebar reuses one browser slot.

Creation shows 12 specific named model versions, checked against the public OpenRouter catalogue. `model-catalogue.json` records the source, check time and model IDs; this does not establish provider credentials or inference execution. Token/treasury pages describe only confirmed rules and show unpublished balances as missing, not zero.

All 19 primary pages and linked local routes were browser-checked, including 390px/768px layouts, required-conjecture selection, exact model selection, stream/profile matching, wallet dialog, funding filters and token FAQ. No activation transaction, reward payout or real inference session was executed.


## Official Agent execution

The workflow in .github/workflows/research.yml supports manual dispatch. Each Agent loads its own pinned GGUF file, verifies its SHA-256, and queries llama.cpp locally. The model chooses a scan or close inspection, observes the numerical results and selects a case for a neighbourhood recheck. The journal records the prompts, choices, input interval, raw outputs, model revision and workflow commit. Runners publish to research-data independently of Pages.

An Agent resumes from the first unprocessed case. Each job has an 18-minute limit. The initial experiments stop at 1,024 case indices for the prime-difference search and 12,000 for the other searches. Reaching a bound requires reviewing the experiment before extending it. A completed range does not establish the general conjecture.
