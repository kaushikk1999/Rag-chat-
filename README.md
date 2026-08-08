# Session 28 — Building a RAG Chatbot
### NextLeap · Gen AI Engineering Programme · Module 7 (RAG, Agents, Deployment & Governance)

60-minute session for UK working professionals with basic Python. Learning outcome: **create a
working RAG chatbot that answers from retrieved evidence rather than memory alone.**

## What's in this folder

| File | Purpose |
|---|---|
| `Session_28_Building_a_RAG_Chatbot.pptx` | 21-slide teaching deck, 16:9, speaker notes on every slide |
| `Session_28_Building_a_RAG_Chatbot.ipynb` | Notebook: grounding prompt, RAG chain, history-aware retriever, citations, evaluation |
| `app.py` | The runnable Streamlit chatbot — the practical's end deliverable |
| `requirements.txt` | Python dependencies |
| `secrets.toml.example` | Template for `.streamlit/secrets.toml` (copy, don't commit the real one) |
| `data/policy_docs.json` | 8 fictional UK company policy sections (leave, expenses, remote work, IT security) — the corpus |
| `data/eval_set.json` | 5 known questions with expected answer facts + source, for evaluation |
| `figures/` | Self-made diagrams used in the deck (RAG loop, prompt template, citations, memory, evaluation, architecture) |

## Session outline

**Theory (~70%):** the shift from retrieval to a trustworthy conversation; the retriever-generation
loop; prompt templates as the place grounding is enforced; citation handling (and why a fabricated
citation is worse than none); conversation memory via a history-aware retriever that rewrites vague
follow-ups into standalone queries; evaluation with known questions as a repeatable regression check;
the full chatbot architecture (UI ↔ chain ↔ Chroma + swappable LLM).

**Practical (~30%, LangChain + Chroma + Streamlit):** write a grounding prompt template; build the
retriever-generation chain (`create_stuff_documents_chain` + `create_retrieval_chain`); add a
`create_history_aware_retriever` for follow-ups; return answers with their sources; wrap it all in a
Streamlit chat UI; evaluate against the five-question set.

**Homework:** add source display to your chatbot and create a five-question evaluation set, run it,
and analyse any failures.

## Running the notebook

```
pip install -r requirements.txt
export GEMINI_API_KEY="your-key-here"
jupyter notebook Session_28_Building_a_RAG_Chatbot.ipynb
```

## Running the chatbot

```
pip install -r requirements.txt
cp secrets.toml.example .streamlit/secrets.toml     # then edit in your real key
streamlit run app.py
```

Get a free API key at [aistudio.google.com/apikey](https://aistudio.google.com/apikey). To deploy on
[Streamlit Community Cloud](https://share.streamlit.io), push this folder to GitHub and add
`GEMINI_API_KEY` in the app's Secrets panel instead of a local file.

**Swapping the LLM:** the model is a single `ChatGoogleGenerativeAI` object in both the notebook and
`app.py`. Replace it with `ChatOpenAI` or `ChatOllama` (and its import) to change provider — the rest
of the chain is unchanged.

**Note on outputs:** the sandbox this pack was built in has no internet access to the Gemini API, so
every notebook cell and `app.py` was verified to be syntactically correct (`ast.parse`), and the
notebook ships with **outputs cleared**. Students see real answers, sources and eval scores the first
time they run it locally.

## Continuity

- **Previous:** Session 27 — Vector Databases and RAG Foundations (the retrieval layer this chatbot
  is built on).
- **Next:** Session 29 — Agents & Tool Use (the model decides *when* to retrieve, calculate or call a
  tool, rather than always retrieving).

## References

- LangChain — [Conversational RAG / Q&A with chat history](https://docs.langchain.com/oss/python/langchain/rag)
  (`create_history_aware_retriever` + `create_retrieval_chain`; the older `ConversationalRetrievalChain` is deprecated).
- LangChain — [Chroma vector store integration](https://docs.langchain.com/oss/python/integrations/vectorstores/chroma).
- Google — [Gemini API docs](https://ai.google.dev/gemini-api/docs).
- Streamlit — [Build a basic LLM chat app](https://docs.streamlit.io/develop/tutorials/chat-and-llm-apps).
- Lewis et al. (2020) — *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* (the original RAG paper).
- NextLeap Session 27 — Vector Databases and RAG Foundations.
