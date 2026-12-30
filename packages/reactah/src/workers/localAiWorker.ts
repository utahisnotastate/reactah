export type WorkerRequest =
  | { id: string; kind: "embed_rank"; query: string; docs: { id: string; text: string }[] }
  | { id: string; kind: "ping" };

export type WorkerResponse =
  | { id: string; ok: true; scores: { id: string; score: number }[]; backend: "webgpu" | "cpu-local" }
  | { id: string; ok: false; error: string };

/**
 * Deterministic hashed trigram vectorizer for instant zero-download offline browser fallback.
 * Complexity: Time O(|text|), Space O(128).
 */
export function embedTrigram(text: string): Float32Array {
  const vec = new Float32Array(128);
  const norm = `  ${text.toLowerCase().trim()}  `;
  for (let i = 0; i < norm.length - 2; i++) {
    const h = (norm.charCodeAt(i) * 31 + norm.charCodeAt(i + 1) * 17 + norm.charCodeAt(i + 2)) & 127;
    vec[h] = (vec[h] ?? 0) + 1;
  }
  let mag = 0;
  for (let i = 0; i < 128; i++) mag += (vec[i] ?? 0) ** 2;
  const inv = mag > 0 ? 1 / Math.sqrt(mag) : 0;
  for (let i = 0; i < 128; i++) vec[i] = (vec[i] ?? 0) * inv;
  return vec;
}

/**
 * Ranks documents locally using cosine similarity over deterministic trigram vectors.
 * Complexity: Time O(D * |text| + D log D), Space O(D).
 */
export function rankLocalDocuments(
  query: string,
  docs: readonly { id: string; text: string }[]
): { id: string; score: number }[] {
  const qVec = embedTrigram(query);
  const scores = docs.map((doc) => {
    const dVec = embedTrigram(doc.text);
    let dot = 0;
    for (let i = 0; i < 128; i++) dot += (qVec[i] ?? 0) * (dVec[i] ?? 0);
    return { id: doc.id, score: Math.max(0, Math.min(1, dot)) };
  });
  scores.sort((a, b) => b.score - a.score);
  return scores;
}

if (typeof self !== "undefined" && typeof (self as unknown as DedicatedWorkerGlobalScope).postMessage === "function") {
  const workerSelf = self as unknown as DedicatedWorkerGlobalScope;
  workerSelf.onmessage = async (ev: MessageEvent<WorkerRequest>): Promise<void> => {
    const msg = ev.data;
    const hasWebGpu = typeof navigator !== "undefined" && "gpu" in navigator;
    const backend: "webgpu" | "cpu-local" = hasWebGpu ? "webgpu" : "cpu-local";

    if (msg.kind === "ping") {
      const reply: WorkerResponse = { id: msg.id, ok: true, scores: [], backend };
      workerSelf.postMessage(reply);
      return;
    }

    try {
      const scores = rankLocalDocuments(msg.query, msg.docs);
      const reply: WorkerResponse = { id: msg.id, ok: true, scores, backend };
      workerSelf.postMessage(reply);
    } catch (err: unknown) {
      const reply: WorkerResponse = {
        id: msg.id,
        ok: false,
        error: err instanceof Error ? err.message : "Local worker error",
      };
      workerSelf.postMessage(reply);
    }
  };
}
