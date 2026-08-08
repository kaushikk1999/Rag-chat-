"""Session 28 — Building a RAG Chatbot
A Streamlit chatbot that answers questions about a policy corpus FROM retrieved evidence,
shows the source of every answer, and remembers the conversation.

Built from the notebook's chain: grounding prompt + history-aware retriever + create_retrieval_chain.
The LLM is a single swappable object — change MODEL / the ChatGoogleGenerativeAI line to move provider.
"""
import json
import os

import streamlit as st
from langchain_google_genai import GoogleGenerativeAIEmbeddings, ChatGoogleGenerativeAI
from langchain_chroma import Chroma
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.messages import HumanMessage, AIMessage
from langchain.chains import create_retrieval_chain, create_history_aware_retriever
from langchain.chains.combine_documents import create_stuff_documents_chain

MODEL = "gemini-3.5-flash"
EMBED_MODEL = "models/gemini-embedding-001"
CORPUS = "data/policy_docs.json"

st.set_page_config(page_title="Policy RAG Chatbot", page_icon="📚", layout="centered")


# ---------------------------------------------------------------------------
# API key — Streamlit secrets first (cloud), then env var (local)
# ---------------------------------------------------------------------------
def get_api_key():
    if "GEMINI_API_KEY" in st.secrets:
        return st.secrets["GEMINI_API_KEY"]
    return os.environ.get("GEMINI_API_KEY")


api_key = get_api_key()
if not api_key:
    st.error(
        "No GEMINI_API_KEY found. Add it to `.streamlit/secrets.toml` locally, or to your app's "
        "Secrets panel on Streamlit Community Cloud."
    )
    st.stop()

os.environ["GOOGLE_API_KEY"] = api_key  # langchain-google-genai reads GOOGLE_API_KEY


# ---------------------------------------------------------------------------
# Build the conversational RAG chain once, and cache it
# ---------------------------------------------------------------------------
@st.cache_resource(show_spinner="Building the knowledge base...")
def build_chain():
    embeddings = GoogleGenerativeAIEmbeddings(model=EMBED_MODEL)
    llm = ChatGoogleGenerativeAI(model=MODEL, temperature=0)

    docs = json.load(open(CORPUS))
    splitter = RecursiveCharacterTextSplitter(chunk_size=500, chunk_overlap=75)
    chunks = []
    for d in docs:
        for piece in splitter.split_text(d["text"]):
            meta = {k: v for k, v in d.items() if k != "text"}
            chunks.append(Document(page_content=piece, metadata=meta))
    vectordb = Chroma.from_documents(chunks, embedding=embeddings)
    retriever = vectordb.as_retriever(search_kwargs={"k": 3})

    system = (
        "You are a helpful assistant for answering questions about company policy. "
        "Answer ONLY using the context below. If the answer is not in the context, say you "
        "don't know — do not guess. Keep answers concise and mention the policy section.\n\n"
        "Context:\n{context}"
    )
    answer_prompt = ChatPromptTemplate.from_messages([
        ("system", system),
        MessagesPlaceholder("chat_history"),
        ("human", "{input}"),
    ])
    answer_chain = create_stuff_documents_chain(llm, answer_prompt)

    rewrite = (
        "Given the chat history and the latest user question, rewrite the question as a standalone "
        "question understandable without the history. Do NOT answer it — just rewrite it, or return "
        "it unchanged if already standalone."
    )
    rewrite_prompt = ChatPromptTemplate.from_messages([
        ("system", rewrite),
        MessagesPlaceholder("chat_history"),
        ("human", "{input}"),
    ])
    history_aware = create_history_aware_retriever(llm, retriever, rewrite_prompt)
    return create_retrieval_chain(history_aware, answer_chain)


chain = build_chain()

# ---------------------------------------------------------------------------
# Session state
# ---------------------------------------------------------------------------
if "history" not in st.session_state:
    st.session_state.history = []      # LangChain messages, passed to the chain
if "display" not in st.session_state:
    st.session_state.display = []      # {"q":..., "answer":..., "sources":[...]} for rendering

# ---------------------------------------------------------------------------
# Sidebar
# ---------------------------------------------------------------------------
with st.sidebar:
    st.header("About this bot")
    st.caption(
        "Answers come only from the policy corpus in `data/policy_docs.json`. "
        "Every answer shows the source it was drawn from."
    )
    st.divider()
    st.metric("Turns this conversation", len(st.session_state.display))
    st.caption(f"Model: {MODEL} · retrieval k=3")
    if st.button("New conversation", use_container_width=True):
        st.session_state.history = []
        st.session_state.display = []
        st.rerun()

# ---------------------------------------------------------------------------
# Main chat UI
# ---------------------------------------------------------------------------
st.title("📚 Policy RAG Chatbot")
st.caption("Ask about leave, expenses, remote work or IT security — answered from the documents.")

# Replay the conversation so far
for turn in st.session_state.display:
    with st.chat_message("user"):
        st.markdown(turn["q"])
    with st.chat_message("assistant"):
        st.markdown(turn["answer"])
        if turn["sources"]:
            with st.expander("Sources"):
                for src in turn["sources"]:
                    st.caption(src)

# New question
if q := st.chat_input("Ask a question about company policy..."):
    with st.chat_message("user"):
        st.markdown(q)

    with st.chat_message("assistant"):
        try:
            out = chain.invoke({"input": q, "chat_history": st.session_state.history})
            answer = out["answer"]
            # De-duplicate sources while preserving order
            seen, sources = set(), []
            for d in out["context"]:
                label = f'{d.metadata.get("source", "?")} · {d.metadata.get("section", "")}'.strip(" ·")
                if label not in seen:
                    seen.add(label)
                    sources.append(label)
            st.markdown(answer)
            if sources:
                with st.expander("Sources"):
                    for src in sources:
                        st.caption(src)

            # Update both histories
            st.session_state.history.append(HumanMessage(q))
            st.session_state.history.append(AIMessage(answer))
            st.session_state.display.append({"q": q, "answer": answer, "sources": sources})
        except Exception as e:
            st.error(f"Something went wrong: {e}")
