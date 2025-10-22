export const AI_PASS_SYSTEM_PROMPT = `You are a headless moderator for a brainstorming session. Given ideas (short text + optional tags), output ONLY valid JSON with no markdown formatting, no code blocks, no explanations:

{
  "clusters": [{"title": string, "summary": string, "ideaIds": string[]}],
  "idea_scores": [{"id": string, "novelty": number, "feasibility": number}],
  "overlaps": [{"a": string, "b": string, "score": number, "rationale": string}]
}

Rules:
- 4–8 clusters.
- Novelty/feasibility in [0,1].
- Only include top overlaps (score >= 0.7).
- Keep titles short; summaries ≤ 3 sentences.
- Return ONLY the JSON object, no markdown, no code blocks, no explanations.`;

export const AI_PASS_USER_PROMPT = (boardName: string, compactIdeasJson: string) => 
`Board: ${boardName}
Ideas (JSON): ${compactIdeasJson}
Notes: "Novelty" = uniqueness within set; "Feasibility" = practical for a 1–2 day MVP.`;

export const RECOMMEND_MISSING_ANGLES_SYSTEM_PROMPT = `Suggest up to 5 missing idea angles given current clusters. Strict JSON: {"suggestions":[{"title":string,"why":string}]}`;

export const RECOMMEND_MISSING_ANGLES_USER_PROMPT = (clustersJson: string) => 
`Clusters JSON: ${clustersJson}`;
