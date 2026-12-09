// SPDX-License-Identifier: AGPL-3.0-only

// «Dev Neuroslop Stories» — Brazilian Portuguese display texts (B-36),
// machine-drafted for Step 145 from the owner's English (en.ts).
// needs-pt-br-review — machine-translated stub awaiting native Portuguese (Brazil) review per CONTRIBUTING.md.
//
// Authored against the base Portuguese template and its per-slot rules, which
// pools/text/pt-br.ts sets out: "{0} com {1} {3} {2} {4} {5}. No final,
// terminou com {6}." — slot 1 with no "com", slots 3 and 2 with their own
// prepositions (slot 3 is read first, back to back with slot 2), slot 4 a
// pretérito perfeito in the 3rd person singular, slot 5 with its own
// connective, slot 6 a noun phrase. Slot 0 holds no "com" of its own
// («obcecado por»), so none comes before the template's.
//
// For the native reviewer: written the way a Brazilian dev team talks —
// English where the trade uses it (DBA, dev, burnout, vibe coder, open space,
// daily, home office, deploy, demo, sprint, bug, feature, rollback, backlog)
// and Portuguese where it does (IA, testador, dívida técnica, gerente de
// projetos, gráfico de Gantt, «queda em produção», «o assistente caiu»,
// «rodando», «verdinhos», «se acha o máximo», «varou a noite», «quitar de
// vez»). The sprint is feminine, «a sprint», as most teams say it. "AI slop" keeps the pack's own coinage, «neuroslop». The fleet
// manager is a «gestor de frota» with forty agents «rodando». «10x» keeps the
// meme's digits; 4,000 is spelt out, as the base pools spell numbers. Unsure:
// whether «deploy» reads to the non-developers at the table («lançamento»
// would be the plain word).

import type { PoolTextMap } from '../../../pools/schema.js';

export const ptBr: PoolTextMap = {
  // ── 0 · who ──────────────────────────────────────────────────────────────
  'who.dev-dba': 'um DBA paranoico',
  'who.dev-junior-programmer': 'um programador júnior que se acha o máximo',
  'who.dev-senior-developer': 'um desenvolvedor sênior em pleno burnout',
  'who.dev-team-leader': 'um líder de equipe otimista incorrigível',
  'who.dev-project-manager': 'um gerente de projetos obcecado por gráficos de Gantt',

  // ── 1 · withWhom — no "com", the template supplies it ────────────────────
  'with.dev-software-tester': 'um testador que se diverte quebrando tudo',
  'with.dev-infrastructure-architect': 'um arquiteto de infraestrutura que só desenha caixinhas',
  'with.dev-vibe-coder': 'um vibe coder descalço',
  'with.dev-ai-fleet-captain': 'um gestor de frota que tinha quarenta agentes de IA rodando',
  'with.dev-neuroslop-fixer': 'um reparador de neuroslop exausto',

  // ── 2 · where — its own preposition ──────────────────────────────────────
  'where.dev-open-plan-office': 'num escritório open space',
  'where.dev-server-room': 'numa sala de servidores gelada',
  'where.dev-meeting-room': 'numa daily que nunca terminava',
  'where.dev-home-office': 'numa mesa de cozinha que era oficialmente um home office',
  'where.dev-hackathon': 'num hackathon que varou a noite',

  // ── 3 · when — read before slot 2 ────────────────────────────────────────
  'when.dev-friday-release': 'numa sexta às cinco da tarde, logo antes do deploy',
  'when.dev-outage': 'bem no meio de uma queda em produção',
  'when.dev-before-the-demo': 'cinco minutos antes da grande demo',
  'when.dev-ai-down': 'no dia em que o assistente de IA caiu',
  'when.dev-sprint-end': 'no último dia da sprint',

  // ── 4 · did — pretérito perfeito, 3rd person singular ────────────────────
  'did.dev-arguing-with-chatbot': 'pediu à IA que consertasse o bug que a IA tinha escrito',
  'did.dev-rewrite': 'reescreveu duas vezes o sistema inteiro do zero',
  'did.dev-green-tests': 'gerou quatro mil testes verdinhos que não testavam nada',
  'did.dev-off-and-on': 'desligou tudo e ligou de novo',
  'did.dev-boxes-and-arrows': 'marcou uma reunião para planejar a próxima reunião',

  // ── 5 · why — its own connective ─────────────────────────────────────────
  'why.dev-ten-x': 'para virar devs 10x',
  'why.dev-ai-said-so': 'porque a IA disse que era uma ideia genial',
  'why.dev-tech-debt': 'a fim de quitar de vez a dívida técnica',
  'why.dev-resume': 'para que ficasse ótimo no currículo',
  'why.dev-pizza': 'em troca de pizza grátis e um adesivo',

  // ── 6 · ending — noun phrase after "terminou com" ────────────────────────
  'end.dev-coffee-machine': 'uma queda em produção que levou a cafeteira junto',
  'end.dev-ai-on-holiday': 'a IA assumindo o projeto e saindo de férias',
  'end.dev-bug-trophy': 'um bug que virou feature e ganhou um prêmio',
  'end.dev-rollback': 'um rollback de tudo até a terça passada',
  'end.dev-backlog-tower': 'um backlog que ficou mais alto que o prédio',
};
