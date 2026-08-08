import nbformat as nbf
nb = nbf.v4.new_notebook(); cells=[]
def md(t): cells.append(nbf.v4.new_markdown_cell(t))
def code(t): cells.append(nbf.v4.new_code_cell(t))

md("""# Session 28 — Building a RAG Chatbot
### NextLeap · Gen AI Engineering Programme

**Learning outcome:** create a working RAG chatbot that answers from retrieved evidence rather than
memory alone.

**What you'll do:** take the retrieval layer from Session 27 and add the *generation* side — a
grounding prompt, a history-aware retriever for follow-up questions, answers that carry their
sources, and a five-question evaluation set. Then see how the same chain drops into `app.py`, today's
Streamlit chatbot.

**Tools:** `langchain`, `langchain-chroma`, `langchain-google-genai` (Gemini), `streamlit` (the UI,
run separately via `streamlit run app.py`).

> **Setup (once):** `pip install langchain langchain-chroma langchain-google-genai chromadb
> streamlit`, get a free key at aistudio.google.com/apikey, then `export GEMINI_API_KEY="your-key"`.
> This notebook ships with outputs cleared — the sandbox that built it has no internet access to the
> Gemini API, so run it locally to see real answers.""")

md("""## 1 · Setup — embeddings, LLM, and build (or load) the vector store
We reuse Session 27's corpus and the **same embedding model** for indexing and querying. The LLM is a
single swappable object — change this one line to use OpenAI or a local model instead.""")
code('''import json
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document

embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
llm = ChatGoogleGenerativeAI(model="gemini-3.5-flash", temperature=0)  # temperature=0 = faithful, not creative

# Build the Chroma store from the policy corpus (the Session 27 step, condensed)
docs = json.load(open("data/policy_docs.json"))
splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=75)
chunks = []
for d in docs:
    for piece in splitter.split_text(d["text"]):
        meta = {k: v for k, v in d.items() if k != "text"}
        chunks.append(Document(page_content=piece, metadata=meta))

vectordb = Chroma.from_documents(chunks, embedding=embeddings)
print(f"{len(docs)} docs -> {len(chunks)} chunks indexed in Chroma")''')

md("""## 2 · The grounding prompt template
The single most important thing you write in a RAG system: the rule that forces answers to come from
the retrieved context, and to admit when the answer isn't there.""")
code('''from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

SYSTEM = (
    "You are a helpful assistant for answering questions about company policy. "
    "Answer ONLY using the context below. If the answer is not in the context, "
    "say you don't know — do not guess. Keep answers concise and cite the policy section.\\n\\n"
    "Context:\\n{context}"
)

prompt = ChatPromptTemplate.from_messages([
    ("system", SYSTEM),
    MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
])
print("Prompt template ready with slots: context, chat_history, input")''')

md("""## 3 · The retriever-generation chain
`create_stuff_documents_chain` stuffs the retrieved chunks into `{context}` and calls the LLM;
`create_retrieval_chain` wires the retriever to it so a question flows: retrieve → prompt → answer.""")
code('''from langchain.chains import create_retrieval_chain
from langchain.chains.combine_documents import create_stuff_documents_chain

retriever = vectordb.as_retriever(search_kwargs={"k": 3})
answer_chain = create_stuff_documents_chain(llm, prompt)
rag_chain = create_retrieval_chain(retriever, answer_chain)

out = rag_chain.invoke({"input": "How many annual leave days do I get?", "chat_history": []})
print("ANSWER:\\n", out["answer"])
print("\\nSOURCES:")
for d in out["context"]:
    print(" -", d.metadata["source"], "·", d.metadata["section"])''')

md("""## 4 · Conversation memory — a history-aware retriever
A follow-up like *"and for part-timers?"* is meaningless to the retriever on its own. The
history-aware retriever rewrites it into a standalone query first, using the chat history, then
retrieves the right chunks.""")
code('''from langchain.chains import create_history_aware_retriever

REWRITE = (
    "Given the chat history and the latest user question, rewrite the question as a "
    "standalone question that can be understood without the history. Do NOT answer it — "
    "just rewrite it (or return it unchanged if it is already standalone)."
)
rewrite_prompt = ChatPromptTemplate.from_messages([
    ("system", REWRITE),
    MessagesPlaceholder("chat_history"),
    ("human", "{input}"),
])

history_aware_retriever = create_history_aware_retriever(llm, retriever, rewrite_prompt)
conversational_rag = create_retrieval_chain(history_aware_retriever, answer_chain)
print("Conversational RAG chain ready — follow-ups will now work.")''')

md("""## 5 · Hold a short conversation (with memory + sources)
We keep the running history as a list of LangChain messages and pass it in every turn. Watch the
follow-up in turn 2 resolve correctly thanks to the query rewrite.""")
code('''from langchain_core.messages import HumanMessage, AIMessage

def ask(question, history):
    out = conversational_rag.invoke({"input": question, "chat_history": history})
    history.append(HumanMessage(question))
    history.append(AIMessage(out["answer"]))
    sources = [f'{d.metadata["source"]} · {d.metadata["section"]}' for d in out["context"]]
    return out["answer"], sources, history

history = []
for q in ["How many annual leave days do I get?", "And for part-timers?"]:
    answer, sources, history = ask(q, history)
    print(f"USER: {q}\\nBOT:  {answer}\\nSOURCES: {sources}\\n{'-'*60}")''')

md("""## 6 · Evaluate with known questions
Load the five-question set — each with the facts the answer should contain and the source it should
cite — run each through the bot with a fresh (empty) history, and score two things: right facts, and
right source. Re-run this after any change to catch regressions.""")
code('''evals = json.load(open("data/eval_set.json"))["questions"]

passes = 0
for e in evals:
    out = conversational_rag.invoke({"input": e["question"], "chat_history": []})
    answer = out["answer"]
    top_source = out["context"][0].metadata["source"] if out["context"] else None
    facts_ok = all(k.lower() in answer.lower() for k in e["expected_answer_contains"])
    source_ok = (top_source == e["expected_source"])
    ok = facts_ok and source_ok
    passes += ok
    print(f"{e['id']}: {'PASS' if ok else 'CHECK'}  facts={facts_ok} source={source_ok}")
    if not ok:
        print(f"    Q: {e['question']}")
        print(f"    got source: {top_source}  (expected {e['expected_source']})")
print(f"\\n{passes}/{len(evals)} passed")''')

md("""## 7 · Exercises (in class)
**A.** Change the retriever's `k` from 3 to 1, rebuild `conversational_rag`, and re-run the
evaluation. Does answering from a single chunk help or hurt?

**B.** Ask the bot something the corpus does NOT cover (e.g. *"What's the dress code?"*). Does it
correctly say it doesn't know? If not, strengthen the SYSTEM prompt.

**C.** Add a new document to `data/policy_docs.json`, rebuild the store, and write a sixth evaluation
question for it. Does the bot retrieve and cite the new document?""")
code('''# Exercise B starter — the "I don't know" path:
out = conversational_rag.invoke({"input": "What is the office dress code?", "chat_history": []})
print(out["answer"])''')

md("""## 8 · Homework — add source display and a five-question evaluation set

1. Make sure your chatbot (`app.py`, or your own build) **shows the source(s)** for every answer —
   the Sources expander under each reply is the minimum.
2. Write **five known questions** for your own corpus, each with the answer and source you expect
   (use `data/eval_set.json` as the template).
3. Run all five through your bot and record which passed and which didn't.
4. For any it got wrong, note **why** — usually retrieval missed the right chunk, not the model.

**Deliverable:** your app (with source display) + your filled-in evaluation results.

**Stretch:** make the bot reliably answer *"I don't know"* when retrieval finds nothing relevant.

---
### Recap
You added the generation side to Session 27's retriever: a grounding prompt, a history-aware chain
for follow-ups, answers that carry their sources, and a repeatable known-question evaluation. That's
a working RAG chatbot. Next session (**29 — Agents & Tool Use**) we give the model agency: it decides
*when* to retrieve, calculate, or call an external tool, rather than always retrieving.""")

nb["cells"]=cells
nb.metadata={"kernelspec":{"display_name":"Python 3","language":"python","name":"python3"},
             "language_info":{"name":"python","version":"3.11"}}
with open("Session_28_Building_a_RAG_Chatbot.ipynb","w") as f: nbf.write(nb,f)
print("Notebook written:", len(cells), "cells")
