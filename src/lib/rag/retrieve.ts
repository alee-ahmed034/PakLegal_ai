// Retrieval: finds the Pakistani legal provisions most relevant to a question.
//
//  1. Direct lookup - provisions the question names ("Section 489-F PPC", "دفعہ 302").
//  2. Meaning search - embed the question (plus glossary terms) and find the closest chunks.
//  3. Keep the best few within a size budget (the free Groq tier allows ~8,000 tokens/min).

import { embed, getRagBindings, type VectorMatch } from "./cloudflare";
import { expandQuery } from "./glossary";
import { LAW_BY_ID, displayNumber, type LawId } from "./laws";
import { chunkIdsFor, findReferences } from "./references";

export interface LegalSource {
  id: string;
  law: LawId;
  lawName: string;
  unit: "Article" | "Section";
  number: string;
  displayNumber: string;
  title: string;
  text: string;
  url: string;
  // Long provisions are stored in parts; part 1 of 1 for most.
  part: number;
  parts: number;
  // "reference" = the user named it; "search" = found by meaning (with similarity score).
  matchedBy: "reference" | "search";
  score?: number;
}

export type RetrievalStatus = "ok" | "no_match" | "unavailable";

export interface RetrievalResult {
  status: RetrievalStatus;
  sources: LegalSource[];
}

const TOP_K = 8;
// Cosine similarity below this is treated as "not relevant". On test questions relevant
// provisions scored 0.53-0.77 and off-topic questions ("hello", recipes, visas) at most 0.43.
const MIN_SCORE = 0.5;
// Also drop matches much weaker than the best one, so loosely related provisions are not sent.
const MAX_GAP_FROM_BEST = 0.1;
const MAX_SOURCES = 5;
const MAX_CONTEXT_CHARS = 7000;
const MAX_DIRECT_IDS = 6;

// Pakistani statutes often define an offence in one section and set its punishment or key remedy
// in a neighbouring section; when search lands on the definition, fetch its companion too.
const COMPANION_PROVISIONS: Record<string, string[]> = {
  "ppc-300": ["ppc-302"],
  "ppc-378": ["ppc-379"],
  "ppc-390": ["ppc-392"],
  "ppc-405": ["ppc-406"],
  "ppc-415": ["ppc-420"],
  "ppc-441": ["ppc-448"],
  "ppc-442": ["ppc-448"],
  "ppc-445": ["ppc-448", "ppc-457"],
  "ppc-361": ["ppc-363"],
  "ppc-499": ["ppc-500"],
  "ppc-503": ["ppc-506"],
  "crpc-154": ["crpc-22a"],
  "crpc-61": ["constitution-10"],
};

// PECA only covers electronic/cyber/online offences; keep it out of purely physical/offline queries
// unless the caller explicitly filtered to PECA or the text contains cyber/online signals.
const CYBER_SIGNAL =
  /\b(peca|cyber\w*|online|internet|website|social\s?media|facebook|instagram|whatsapp|tiktok|twitter|youtube|snapchat|email|e-mail|gmail|account|password|hack\w*|phish\w*|spoof\w*|sim\s?card|computer|laptop|digital|electronic|sms|fake\s?profile|fake\s?page|fake\s?news)\b|آن\s?لائن|انٹرنیٹ|فیس\s?بک|واٹس\s?ایپ|سائبر|الیکٹرانک|پیکا|اکاؤنٹ|ہیک|جھوٹی\s?خبر|ای میل/i;

function baseProvisionId(chunkId: string): string {
  return chunkId.replace(/-p\d+$/, "");
}

function toSource(
  id: string,
  metadata: Record<string, unknown> | undefined,
  matchedBy: LegalSource["matchedBy"],
  score?: number,
): LegalSource | null {
  if (!metadata) return null;
  const law = LAW_BY_ID[metadata.law as LawId];
  if (!law) return null;
  const number = String(metadata.number);
  return {
    id,
    law: law.id,
    lawName: law.name,
    unit: law.unit,
    number,
    displayNumber: displayNumber(law.id, number),
    title: String(metadata.title ?? ""),
    text: String(metadata.text ?? ""),
    url: law.sourceUrl,
    part: Number(metadata.part ?? 1),
    parts: Number(metadata.parts ?? 1),
    matchedBy,
    score,
  };
}

export interface RetrievalOptions {
  // Only search these laws.
  laws?: LawId[];
  // Text to scan for named provisions ("Section 489-F PPC"); defaults to the queries.
  referenceText?: string;
  maxSources?: number;
  maxContextChars?: number;
  // Drop matches this far below each query's best match; null keeps everything above MIN_SCORE.
  maxGapFromBest?: number | null;
  // Set false to look up explicitly named provisions only (e.g. out-of-scope civil disputes).
  semanticSearch?: boolean;
}

// Several queries (e.g. the separate legal issues in one incident) are searched together; their
// results are interleaved so every issue gets its best provisions in before any gets a second.
export async function retrieveLegalSources(
  queries: string | string[],
  {
    laws,
    referenceText,
    maxSources = MAX_SOURCES,
    maxContextChars = MAX_CONTEXT_CHARS,
    maxGapFromBest = MAX_GAP_FROM_BEST,
    semanticSearch = true,
  }: RetrievalOptions = {},
): Promise<RetrievalResult> {
  const queryList = (Array.isArray(queries) ? queries : [queries]).filter((q) => q.trim());
  const refInput = referenceText ?? queryList.join("\n");
  if (!queryList.length && (!referenceText || semanticSearch)) {
    return { status: "no_match", sources: [] };
  }

  const bindings = await getRagBindings();
  if (!bindings) return { status: "unavailable", sources: [] };

  try {
    const named = findReferences(refInput).filter((r) => !laws?.length || laws.includes(r.law));
    const directIds = chunkIdsFor(named).slice(0, MAX_DIRECT_IDS);
    if (!semanticSearch || !queryList.length) {
      const direct = directIds.length ? await bindings.index.getByIds(directIds) : [];
      const sources = direct
        .map((v) => toSource(v.id, v.metadata, "reference"))
        .filter((s): s is LegalSource => Boolean(s))
        .slice(0, maxSources);
      return { status: sources.length ? "ok" : "no_match", sources };
    }

    const [direct, vectors] = await Promise.all([
      directIds.length ? bindings.index.getByIds(directIds) : Promise.resolve([]),
      embed(bindings.ai, queryList.map(expandQuery)),
    ]);
    const allowPeca =
      Boolean(laws?.includes("peca")) ||
      CYBER_SIGNAL.test([referenceText, ...queryList].filter(Boolean).join("\n"));

    const perQuery = await Promise.all(
      vectors.map(async (vector) => {
        const { matches } = await bindings.index.query(vector, {
          topK: TOP_K,
          returnMetadata: "all",
          filter: laws?.length ? { law: { $in: laws } } : undefined,
        });
        const scoped = allowPeca
          ? matches
          : matches.filter((m: VectorMatch) => m.metadata?.law !== "peca");
        const best = Math.max(0, ...scoped.map((m) => m.score));
        const cutoff = Math.max(MIN_SCORE, maxGapFromBest === null ? 0 : best - maxGapFromBest);
        return scoped.filter((m: VectorMatch) => m.score >= cutoff);
      }),
    );

    // Interleave across queries while prioritizing higher-scoring matches at each rank so a
    // weak sub-query match cannot displace strong results from the primary legal issues.
    const globalBest = Math.max(0, ...perQuery.flat().map((m) => m.score));
    const globalCutoff =
      maxGapFromBest === null ? MIN_SCORE : Math.max(MIN_SCORE, globalBest - maxGapFromBest * 1.4);
    const interleaved: VectorMatch[] = [];
    for (let rank = 0; rank < TOP_K; rank++) {
      const tier = perQuery
        .map((matches) => matches[rank])
        .filter((m): m is VectorMatch => Boolean(m) && m.score >= globalCutoff)
        .sort((a, b) => b.score - a.score);
      interleaved.push(...tier);
    }

    // Fetch paired punishment/remedy sections when vector search hits a definition provision.
    const matchedBases = new Set([
      ...direct.map((v) => baseProvisionId(v.id)),
      ...interleaved.slice(0, maxSources).map((m) => baseProvisionId(m.id)),
    ]);
    const companionIds = [...matchedBases]
      .flatMap((base) => COMPANION_PROVISIONS[base] ?? [])
      .filter(
        (id) =>
          !matchedBases.has(id) && (!laws?.length || laws.some((l) => id.startsWith(`${l}-`))),
      );
    const uniqueCompanionIds = [...new Set(companionIds)].slice(0, 4);
    const companions = uniqueCompanionIds.length
      ? await bindings.index.getByIds(uniqueCompanionIds)
      : [];

    const searchSources = interleaved
      .map((m) => toSource(m.id, m.metadata, "search", m.score))
      .filter((s): s is LegalSource => Boolean(s));
    const companionByTrigger = new Map<string, LegalSource[]>();
    for (const c of companions) {
      const src = toSource(c.id, c.metadata, "search");
      if (!src) continue;
      const trigger = [...matchedBases].find((b) => COMPANION_PROVISIONS[b]?.includes(c.id));
      if (!trigger) continue;
      companionByTrigger.set(trigger, [...(companionByTrigger.get(trigger) ?? []), src]);
    }
    const expandedSearch: LegalSource[] = [];
    for (const src of searchSources) {
      expandedSearch.push(src);
      const paired = companionByTrigger.get(baseProvisionId(src.id));
      if (paired) {
        for (const p of paired) {
          expandedSearch.push({ ...p, score: src.score });
        }
        companionByTrigger.delete(baseProvisionId(src.id));
      }
    }

    const candidates = [
      ...direct.map((v) => toSource(v.id, v.metadata, "reference")),
      ...expandedSearch,
    ];

    const sources: LegalSource[] = [];
    const seen = new Set<string>();
    let size = 0;
    for (const s of candidates) {
      if (!s || seen.has(s.id)) continue;
      if (sources.length >= maxSources || size + s.text.length > maxContextChars) continue;
      seen.add(s.id);
      size += s.text.length;
      sources.push(s);
    }
    return { status: sources.length ? "ok" : "no_match", sources };
  } catch (err) {
    console.error("Legal source retrieval failed:", err);
    return { status: "unavailable", sources: [] };
  }
}
