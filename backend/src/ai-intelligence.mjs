// Owner research intelligence register. Source notes are data, not executable instructions.
export const intelligenceRecords=Object.freeze([
  {
    "id": "intel-nanochat",
    "category": "AI Engineering Repositories",
    "title": "karpathy/nanochat",
    "source": "GitHub · 92d63d4e8bb4",
    "url": "https://github.com/karpathy/nanochat/tree/92d63d4e8bb4df75c3b71618f31ddde2378b2bcd",
    "type": "Source review candidate",
    "description": "Training pipeline from tokenizer through evaluation and chat. Study token budgets, batching and checkpoint schedules; don't import weights or assume its published GPU costs apply.",
    "tags": "pretraining training scaling optimizer",
    "revision": "92d63d4e8bb4df75c3b71618f31ddde2378b2bcd",
    "license": "MIT",
    "licenseBlob": "72d95c190c0d14341d5b0720e28c88fb58690821",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-autoresearch",
    "category": "AI Engineering Repositories",
    "title": "karpathy/autoresearch",
    "source": "GitHub · 228791fb499a",
    "url": "https://github.com/karpathy/autoresearch/tree/228791fb499afffb54b46200aca536f79142f117",
    "type": "Source review candidate",
    "description": "Bounded experiment-loop design. Study reproducible fixed-budget comparisons, separate experiment logging and rollback. No autonomous code execution or reuse until license verified.",
    "tags": "experiment research optimizer",
    "revision": "228791fb499afffb54b46200aca536f79142f117",
    "license": "unverified",
    "licenseBlob": null,
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-lm-eval",
    "category": "AI Engineering Repositories",
    "title": "EleutherAI/lm-evaluation-harness",
    "source": "GitHub · d6de81643928",
    "url": "https://github.com/EleutherAI/lm-evaluation-harness/tree/d6de81643928d653435c431bae19945d41d32520",
    "type": "Source review candidate",
    "description": "Standardized evaluations with model adapters. Prioritize held-out task accuracy and exact-answer tests over perplexity alone; implement a native adapter before any installation.",
    "tags": "evaluation benchmark reasoning instruction",
    "revision": "d6de81643928d653435c431bae19945d41d32520",
    "license": "MIT",
    "licenseBlob": "12e6063183935e876e232db276568baf4954b492",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-tokenizers",
    "category": "AI Engineering Repositories",
    "title": "huggingface/tokenizers",
    "source": "GitHub · 2ca5601016f9",
    "url": "https://github.com/huggingface/tokenizers/tree/2ca5601016f921bcf8404f9a4194f06951e4712c",
    "type": "Source review candidate",
    "description": "Study tokenizer throughput, corpus normalization, multilingual encoding, and reproducible vocabulary construction. A new tokenizer requires a deliberate embedding migration or fresh training.",
    "tags": "tokenization tokenizer bpe vocabulary",
    "revision": "2ca5601016f921bcf8404f9a4194f06951e4712c",
    "license": "Apache-2.0",
    "licenseBlob": "261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-llama-cpp",
    "category": "AI Engineering Repositories",
    "title": "ggml-org/llama.cpp",
    "source": "GitHub · 18264f8ee545",
    "url": "https://github.com/ggml-org/llama.cpp/tree/18264f8ee545896fbca793f5ddeb48b4e53d5d4b",
    "type": "Source review candidate",
    "description": "Local inference, quantization, and runtime performance reference. Chaos Core is not currently a compatible GGUF architecture; test conversion and numerical parity before adoption.",
    "tags": "inference runtime quantization gguf",
    "revision": "18264f8ee545896fbca793f5ddeb48b4e53d5d4b",
    "license": "MIT",
    "licenseBlob": "e7dca554bcb802f98408383a864404e3aa4eacca",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-datatrove",
    "category": "AI Engineering Repositories",
    "title": "huggingface/datatrove",
    "source": "GitHub · 90242a8aae5d",
    "url": "https://github.com/huggingface/datatrove/tree/90242a8aae5deba414a84a2eabc13a1141caf773",
    "type": "Source review candidate",
    "description": "Corpus-processing pipelines, filters, deduplication and quality metrics. Adapt provenance and document-level splitting before increasing model size.",
    "tags": "corpus data deduplication pretraining",
    "revision": "90242a8aae5deba414a84a2eabc13a1141caf773",
    "license": "Apache-2.0",
    "licenseBlob": "261eeb9e9f8b2b4b0d119366dda99c6fd7d35c64",
    "rights": "Code license separate from data and weights; not installed or approved."
  },
  {
    "id": "intel-taaft",
    "category": "AI Tool Discovery",
    "title": "There's An AI For That (TAAFT)",
    "source": "External directory",
    "url": "https://theresanaiforthat.com/",
    "type": "Discovery directory",
    "description": "Discover tools by task. Directory entries are leads, not endorsements, license clearance or verified capabilities. Open the official directory manually; direct access and official API rights were not verified. No scraping, paid connector or automatic installation.",
    "tags": "there s an ai for that theresanaiforthat taa ft taaft ai tools directory discovery",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-hf-hub",
    "category": "AI Tool Discovery",
    "title": "Hugging Face Hub",
    "source": "Hugging Face",
    "url": "https://huggingface.co/models",
    "type": "Model discovery",
    "description": "Inspect model cards, architectures, datasets and licensing. Open weights are not necessarily open source. Do not substitute downloaded weights for the original Chaos Core.",
    "tags": "model hub discovery open weights",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-arxiv-ai",
    "category": "AI Research Feeds",
    "title": "arXiv Artificial Intelligence",
    "source": "arXiv",
    "url": "https://arxiv.org/list/cs.AI/recent",
    "type": "Research index",
    "description": "New AI preprints; publication is not peer review. Follow the primary paper and independently reproduce relevant claims.",
    "tags": "research artificial intelligence ai papers",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-arxiv-cl",
    "category": "AI Research Feeds",
    "title": "arXiv Computation and Language",
    "source": "arXiv",
    "url": "https://arxiv.org/list/cs.CL/recent",
    "type": "Research index",
    "description": "Language modeling, tokenization, dialogue and evaluation research.",
    "tags": "nlp language model papers",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-arxiv-lg",
    "category": "AI Research Feeds",
    "title": "arXiv Machine Learning",
    "source": "arXiv",
    "url": "https://arxiv.org/list/cs.LG/recent",
    "type": "Research index",
    "description": "Training, optimization and learning research.",
    "tags": "machine learning training research",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-hf-blog",
    "category": "AI Research Feeds",
    "title": "Hugging Face research and engineering blog",
    "source": "Hugging Face",
    "url": "https://huggingface.co/blog",
    "type": "News index",
    "description": "Model, dataset and open tooling announcements; validate claims and licenses at source.",
    "tags": "ai news research development",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-metr",
    "category": "AI Research Feeds",
    "title": "METR research",
    "source": "METR",
    "url": "https://metr.org/",
    "type": "Evaluation research",
    "description": "Independent evaluations of AI capabilities and reliability. Prefer measured task outcomes over headline model claims.",
    "tags": "benchmark agents research",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-dr-tulu2",
    "category": "AI Development News",
    "title": "DR Tulu 2: research agent training",
    "source": "Allen AI / Hugging Face · 2026-12-01",
    "url": "https://huggingface.co/blog/allenai/dr-tulu2",
    "type": "Dated research announcement",
    "description": "Reported open research agent training in diverse simulated environments. For Knightfall, build verifiable simulated tasks and measure evidence retrieval, tool selection and completion; do not import its pretrained weights.",
    "tags": "agent research simulated environments tool use",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-metr-nov20",
    "category": "AI Development News",
    "title": "AI R&D capability measurement update",
    "source": "METR · 2026-11-20",
    "url": "https://metr.org/blog/2026-11-20-q4-2026-capability-update/",
    "type": "Dated evaluation research",
    "description": "METR reports continued improvements on AI research tasks and increasing measurement difficulty. Use independent, task-based evaluations, not loss-only gates.",
    "tags": "evaluation benchmark ai research development",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  },
  {
    "id": "intel-metr-nov05",
    "category": "AI Development News",
    "title": "Independent assessment of AI R&D acceleration",
    "source": "METR · 2026-11-05",
    "url": "https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/",
    "type": "Dated evaluation research",
    "description": "Study examines AI-assisted development progress at Anthropic. The result is bounded to measured tasks and methodology; it is not proof of autonomous recursive improvement. Keep human review and exact receipts.",
    "tags": "agent coding research acceleration",
    "rights": "Reference metadata and authored note only; no third-party text copied."
  }
].map(Object.freeze));
export const intelligenceCategories=Object.freeze([...new Set(intelligenceRecords.map(r=>r.category))]);
const normalize=s=>String(s).normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
export function searchIntelligence(query="",category=""){
 const words=normalize(query).split(" ").filter(Boolean).slice(0,12);
 return intelligenceRecords.filter(r=>(!category||r.category===category)&&words.every(w=>normalize([r.id,r.title,r.source,r.description,r.tags,r.category].join(" ")).includes(w))).slice(0,32);
}
export function intelligenceRequest(message){
 if(typeof message!=="string"||message.length>300)return null;
 const s=message.trim();
 const m=s.match(/^(ai research|ai news|ai tools|there['’]?s an ai for that|taaft|open source ai|ai repositories)(?:\s*:\s*(.{0,120}))?$/i);
 if(!m)return null;
 const name=normalize(m[1]),category=name==="ai news"?"AI Development News":/^(ai tools|there s an ai for that|theres an ai for that|taaft)$/.test(name)?"AI Tool Discovery":/^(open source ai|ai repositories)$/.test(name)?"AI Engineering Repositories":"";
 const q=m[2]||"";
 const records=searchIntelligence(q,category);
 return {query:q,category:category||"All intelligence",records,discovery:category==="AI Tool Discovery"?intelligenceRecords.find(r=>r.id==="intel-taaft"):null,notice:"Curated source notes as of 2026-12-02; not a live directory search, installed capability or training clearance."};
}
