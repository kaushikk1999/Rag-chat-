const pptxgen = require("pptxgenjs");
const p = new pptxgen();
p.layout = "LAYOUT_WIDE";
p.author = "NextLeap · Gen AI Engineering";
p.title = "Session 28 — Building a RAG Chatbot";

const NAVY="0B1F3A", BLUE="1E4E8C", TEAL="17B2A3", TEALL="8FE3D9",
      GREY="5B6B7B", LIGHT="F4F8FB", INK="0B1F3A", AMBER="F2A900", PURPLE="6E56CF", RED="D64550",
      WHITE="FFFFFF", CARD="FFFFFF", CODEBG="0E2036", MUTE="7A8899";
const BODY="Calibri", HEAD="Cambria", MONO="Courier New";
const FIG="figures/";
const shadow=()=>({type:"outer",color:"9BB0C2",blur:7,offset:3,angle:90,opacity:0.28});
let n=0;
function footer(s){ n++;
  s.addText("NextLeap · Gen AI Engineering  —  Session 28: Building a RAG Chatbot",
    {x:0.5,y:7.06,w:10,h:0.3,fontSize:9,color:MUTE,fontFace:BODY,align:"left",margin:0});
  s.addText(String(n),{x:12.5,y:7.02,w:0.5,h:0.3,fontSize:10,color:MUTE,fontFace:BODY,align:"right",margin:0}); }
function title(s,t,kicker){
  if(kicker) s.addText(kicker.toUpperCase(),{x:0.6,y:0.34,w:12,h:0.3,fontSize:11,color:TEAL,bold:true,charSpacing:2,fontFace:BODY,margin:0});
  s.addText(t,{x:0.6,y:0.62,w:12.1,h:0.85,fontSize:29,bold:true,color:INK,fontFace:HEAD,margin:0}); }
function contentSlide(){ const s=p.addSlide(); s.background={color:LIGHT}; return s; }
function card(s,x,y,w,h,fill){ s.addShape(p.shapes.ROUNDED_RECTANGLE,{x,y,w,h,rectRadius:0.09,fill:{color:fill||CARD},line:{type:"none"},shadow:shadow()}); }
function chip(s,x,y,txt,fill,tc){ s.addShape(p.shapes.ROUNDED_RECTANGLE,{x,y,w:0.44,h:0.44,rectRadius:0.09,fill:{color:fill},line:{type:"none"}});
  s.addText(txt,{x,y,w:0.44,h:0.44,align:"center",valign:"middle",fontSize:15,bold:true,color:tc||WHITE,fontFace:BODY,margin:0}); }
function bullets(s,items,x,y,w,h,fs){
  s.addText(items.map(t=>({text:t,options:{bullet:{code:"2022"},breakLine:true,paraSpaceAfter:8,color:INK,fontSize:fs||16}})),
    {x,y,w,h,fontFace:BODY,valign:"top"}); }
function codeBox(s,x,y,w,h,lines){
  s.addShape(p.shapes.ROUNDED_RECTANGLE,{x,y,w,h,rectRadius:0.06,fill:{color:CODEBG},line:{type:"none"},shadow:shadow()});
  s.addText(lines.map(l=>({text:l.t,options:{color:l.c||"D7E3F0",breakLine:true,fontSize:l.s||12.5}})),
    {x:x+0.22,y:y+0.16,w:w-0.4,h:h-0.3,fontFace:MONO,valign:"top",margin:0,lineSpacingMultiple:1.02}); }

/* 1 · TITLE */
(()=>{ const s=p.addSlide(); s.background={color:NAVY};
  s.addImage({path:FIG+"fig_hero.png",x:9.0,y:0,w:4.33,h:7.5,sizing:{type:"cover",w:4.33,h:7.5},altText:"A chat exchange where the assistant answers a leave-policy question and a follow-up, grounding each answer in a cited policy source"});
  s.addShape(p.shapes.RECTANGLE,{x:8.4,y:0,w:1.4,h:7.5,fill:{color:NAVY,transparency:8},line:{type:"none"}});
  s.addText("NEXTLEAP · GEN AI ENGINEERING PROGRAMME",{x:0.7,y:1.35,w:8,h:0.4,fontSize:13,color:TEAL,bold:true,charSpacing:2,fontFace:BODY,margin:0});
  s.addText("Building a RAG Chatbot",{x:0.68,y:1.95,w:8.0,h:1.5,fontSize:40,bold:true,color:WHITE,fontFace:HEAD,margin:0});
  s.addText("Turn the retrieval layer into a bot that answers from evidence",{x:0.7,y:3.5,w:7.7,h:0.7,fontSize:18,color:TEALL,italic:true,fontFace:BODY,margin:0});
  s.addText([
    {text:"Session 28",options:{bold:true,color:WHITE,breakLine:true,fontSize:15,paraSpaceAfter:4}},
    {text:"Module 7: RAG, Agents, Deployment & Governance",options:{color:"C7D6E6",breakLine:true,fontSize:13,paraSpaceAfter:4}},
    {text:"60-minute live session · Working professionals (UK)",options:{color:"C7D6E6",fontSize:13}},
  ],{x:0.7,y:5.0,w:7.5,h:1.4,fontFace:BODY,valign:"top",margin:0});
  n++; s.addText("1",{x:12.5,y:7.02,w:0.5,h:0.3,fontSize:10,color:"6E86A0",align:"right",margin:0});
  s.addNotes("Welcome to Session 28. Last session we built the retrieval layer — documents chunked, embedded, and stored in Chroma, with similarity_search pulling back the right passages. Today we turn that layer into an actual chatbot: a thing you can hold a conversation with, that answers questions FROM your documents and shows you where each answer came from. This is the payoff of the whole RAG arc. The key idea to hold onto all session: the bot answers from RETRIEVED EVIDENCE, not from the model's memory — and it can prove it with a citation. Practical stack: LangChain to wire the pieces, Chroma for retrieval (from Session 27), Streamlit for the chat UI (from Session 26). We keep the LLM provider swappable. Timing: ~5 recap+why, ~35 theory, ~15 hands-on, ~5 discussion.");
})();

/* 2 · AGENDA & RECAP */
(()=>{ const s=contentSlide(); title(s,"Our 60 minutes today","Agenda & recap");
  card(s,0.6,1.7,6.0,4.9);
  s.addText("The plan",{x:0.9,y:1.9,w:5.4,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  const rows=[["0–5 min","Recap + why grounded answers matter"],["5–20 min","Retriever-generation loop, prompt templates"],["20–35 min","Citations, memory, evaluation"],["35–52 min","Hands-on: build the RAG chatbot"],["52–60 min","Discussion, ethics, homework"]];
  let yy=2.45; rows.forEach(r=>{ s.addText(r[0],{x:0.9,y:yy,w:1.5,h:0.5,fontSize:13,bold:true,color:TEAL,fontFace:BODY,valign:"middle",margin:0});
    s.addText(r[1],{x:2.5,y:yy,w:3.9,h:0.5,fontSize:14,color:INK,fontFace:BODY,valign:"middle",margin:0}); yy+=0.82; });
  card(s,6.95,1.7,5.75,4.9,"EAF4F2");
  s.addText("Recap — Session 27",{x:7.25,y:1.95,w:5.2,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  bullets(s,[
    "We built the retrieval layer: chunk → embed → store.",
    "Chroma + Gemini embeddings, searched by meaning.",
    "similarity_search returned the top-k relevant chunks.",
    "But we stopped at retrieval — no answer generated yet."
  ],7.25,2.5,5.2,3.4,15);
  s.addText("Today: add the generator, memory and citations → a chatbot.",
    {x:7.25,y:5.95,w:5.2,h:0.5,fontSize:13.5,italic:true,bold:true,color:BLUE,fontFace:BODY,valign:"top",margin:0});
  footer(s);
  s.addNotes("Connect to prior learning. Session 27 ended with a working retriever: give it a question, it hands back the most relevant chunks from Chroma. That's half a RAG system. What was missing is the 'G' — generation: taking those chunks and having an LLM write a natural-language answer grounded in them. Today we add that generator, plus the three things that turn a one-shot Q&A into a real assistant: a prompt template that enforces grounding, conversation memory so follow-ups work, and citations so answers are checkable. We finish with evaluation — a repeatable way to know the bot is actually right.");
})();

/* 3 · OBJECTIVES */
(()=>{ const s=contentSlide(); title(s,"What you'll be able to do by 60 minutes","Learning objectives");
  const obj=[
    ["1","Trace the loop","Explain how a question becomes a grounded, cited answer."],
    ["2","Template the prompt","Write a prompt that forces answers from context only."],
    ["3","Handle memory & cites","Support follow-ups and show each answer's source."],
    ["4","Build & evaluate","Ship a RAG chatbot and test it with known questions."]];
  let x=0.6; const w=3.0, gap=0.15;
  obj.forEach(o=>{ card(s,x,1.85,w,4.4); chip(s,x+0.3,2.15,o[0],TEAL);
    s.addText(o[1],{x:x+0.25,y:2.75,w:w-0.5,h:0.8,fontSize:16.5,bold:true,color:BLUE,fontFace:HEAD,valign:"top",margin:0});
    s.addText(o[2],{x:x+0.25,y:3.7,w:w-0.5,h:2.3,fontSize:14,color:INK,fontFace:BODY,valign:"top",margin:0}); x+=w+gap; });
  s.addText("Outcome: “Create a working RAG chatbot that answers from retrieved evidence rather than memory alone.”",
    {x:0.6,y:6.5,w:12.1,h:0.4,fontSize:13,italic:true,color:GREY,fontFace:BODY,align:"center",margin:0});
  footer(s);
  s.addNotes("State objectives explicitly against the official outcome. Objective 1 is the mental model — the retriever-generation loop, which everyone should be able to draw. Objective 2 is the single most important lever for grounding: the prompt template that tells the model to answer ONLY from the provided context and to say 'I don't know' otherwise. Objective 3 is what makes it feel like a real assistant: follow-up questions (memory) and trust (citations). Objective 4 is the deliverable plus the discipline — a working chatbot AND a way to check it's correct, which is the homework.");
})();

/* 4 · WHY THIS MATTERS */
(()=>{ const s=contentSlide(); title(s,"Why a UK professional should care","Why this matters");
  card(s,0.6,1.8,5.9,4.7);
  s.addText("A chatbot that can't be trusted is worse than none",{x:0.9,y:2.0,w:5.3,h:0.7,fontSize:16,bold:true,color:BLUE,fontFace:BODY,valign:"top",margin:0});
  bullets(s,[
    "A generic LLM guesses about YOUR policies — confidently.",
    "A grounded bot answers from the actual document.",
    "Citations let a human verify before acting on the answer.",
    "This is the pattern behind most internal AI assistants."
  ],0.9,2.75,5.3,3.6,15);
  card(s,6.75,1.8,5.95,4.7,"EAF4F2");
  s.addText("Real workplace framings",{x:7.05,y:2.0,w:5.4,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  const scn=[["HR & operations","A “ask the handbook” bot that cites the policy section."],
    ["Customer support","Answer from product docs, with a link to the source."],
    ["Any regulated team","Answers you can audit back to an approved document."]];
  let yy=2.55; scn.forEach(c=>{ s.addText(c[0],{x:7.05,y:yy,w:5.4,h:0.35,fontSize:14,bold:true,color:TEAL,fontFace:BODY,margin:0});
    s.addText(c[1],{x:7.05,y:yy+0.36,w:5.4,h:0.75,fontSize:13.5,color:INK,fontFace:BODY,valign:"top",margin:0}); yy+=1.28; });
  footer(s);
  s.addNotes("Anchor relevance. The failure mode we're designing against is the confident-but-wrong answer on content the model was never trained on — exactly the risk with internal policies, product docs, or regulated material. A grounded, cited chatbot flips that: it answers from the real document and shows its working, so a human can verify before acting. In regulated UK settings — finance, healthcare, legal, HR — that auditability isn't a nice-to-have, it's often the difference between an AI tool you can deploy and one you can't. The three framings are the most common internal deployments learners will actually be asked to build.");
})();

/* 5 · THE SHIFT */
(()=>{ const s=contentSlide(); title(s,"From “retrieval” to a “conversation you can trust”","Theory · the shift");
  card(s,0.6,1.9,6.0,4.5,"EAF4F2");
  s.addText("Session 27: retrieval only",{x:0.9,y:2.1,w:5.4,h:0.4,fontSize:16,bold:true,color:PURPLE,fontFace:HEAD,margin:0});
  bullets(s,[
    "Ask → get back a list of relevant chunks.",
    "You read the chunks and work out the answer.",
    "No natural-language answer, no memory of prior turns.",
    "Great for search; not yet a conversation."
  ],0.9,2.6,5.4,3.2,15);
  card(s,6.75,1.9,5.95,4.5);
  s.addText("Session 28: a RAG chatbot",{x:7.05,y:2.1,w:5.4,h:0.4,fontSize:16,bold:true,color:TEAL,fontFace:HEAD,margin:0});
  bullets(s,[
    "Ask → the bot writes the answer from those chunks.",
    "Follow-ups work — it remembers the conversation.",
    "Every answer carries the source it was drawn from.",
    "If nothing matches, it says so instead of guessing."
  ],7.05,2.6,5.4,3.2,15);
  s.addText("Same retrieval layer underneath — we're adding the generator, the memory and the citations.",
    {x:0.6,y:6.5,w:12.1,h:0.4,fontSize:13.5,italic:true,color:GREY,fontFace:BODY,align:"center",margin:0});
  footer(s);
  s.addNotes("Frame the whole session as a delta on Session 27. Retrieval on its own is search: you get chunks, you interpret them. A chatbot does the interpretation for you — the LLM reads the retrieved chunks and writes a direct answer — and it does so across a conversation, remembering what came before so 'and for part-timers?' makes sense. It also earns trust by citing sources and by refusing to answer when retrieval comes up empty. Crucially, the retrieval layer is unchanged; we are bolting the generation, memory and citation machinery on top. That's the mental model for the next six slides.");
})();

/* 6 · RETRIEVER-GENERATION LOOP */
(()=>{ const s=contentSlide(); title(s,"The retriever-generation loop","Theory · the loop");
  s.addImage({path:FIG+"fig_rag_loop.png",x:0.4,y:1.85,w:12.5,h:4.5,altText:"A loop: user question, retrieve top-k chunks from Chroma, build a prompt with context plus question, LLM generates a grounded answer with sources."});
  footer(s);
  s.addNotes("This is the core mechanism of the whole session. Walk it left to right: the user asks a question; the retriever embeds it and pulls the top-k most relevant chunks from the Chroma store we built in Session 27; those chunks are inserted into a prompt alongside the question; the LLM generates an answer grounded in that context and returns it with its sources. The critical property is that the LLM only ever sees the handful of retrieved chunks — never the whole document collection, and never nothing. Two failure points to flag: if retrieval brings back the wrong chunks, the answer will be wrong no matter how good the model is ('garbage in, garbage out'); and this loop runs afresh on every single turn of the conversation. Everything else today — templates, memory, citations, evaluation — is a refinement of one box in this diagram.");
})();

/* 7 · PROMPT TEMPLATES */
(()=>{ const s=contentSlide(); title(s,"Prompt templates: the form the chain fills in each turn","Theory · prompt templates");
  s.addImage({path:FIG+"fig_prompt_template.png",x:0.7,y:1.8,w:12.0,h:4.6,altText:"A prompt template with four slots: system instructions to answer only from context, chat history, retrieved context, and the user question."});
  footer(s);
  s.addNotes("The prompt template is where grounding is actually enforced — it's the highest-leverage thing you write in a RAG system. Think of it as a form with fixed instructions and blank slots the chain fills in every turn. The system instructions are the rules: 'Answer ONLY using the context below; if the answer isn't in the context, say you don't know; cite the source.' Then three slots get filled automatically each turn — chat_history (so follow-ups have context), context (the top-k chunks the retriever just found), and question (what the user just asked). Because the instructions are constant and only the slot values change, behaviour stays consistent turn to turn. A weak template — one that doesn't insist on grounding — is the number-one reason RAG systems still hallucinate, so we treat this as a first-class design artifact, not an afterthought. In LangChain this is a ChatPromptTemplate with MessagesPlaceholder for the history.");
})();

/* 8 · CITATION HANDLING */
(()=>{ const s=contentSlide(); title(s,"Citation handling: make every answer checkable","Theory · citations");
  s.addImage({path:FIG+"fig_citations.png",x:0.5,y:1.85,w:12.4,h:4.5,altText:"An assistant answer with bracketed markers linking each claim to the source chunk it came from, with a warning to say 'I don't know' rather than invent a citation."});
  footer(s);
  s.addNotes("Citations are what convert a plausible answer into a trustworthy one. The mechanism is simple and it's why we kept metadata on every chunk back in Session 27: each retrieved chunk carries its source file and section, so when we build the answer we can surface exactly which chunks it drew on. Two implementation styles — the simple one we'll use today is to return the retrieved source documents alongside the answer and display them beneath it; a more advanced style asks the model to inline markers like [1], [2] tied to specific sources. Either way the golden rule, in red on the slide: if no relevant chunk was retrieved, the assistant must say 'I don't know' rather than fabricate a citation — a fake citation is worse than no answer because it looks trustworthy. This is enforced partly by the prompt template (Slide 7) and partly by checking whether retrieval returned anything before answering.");
})();

/* 9 · CONVERSATION MEMORY */
(()=>{ const s=contentSlide(); title(s,"Conversation memory: making follow-ups actually work","Theory · memory");
  s.addImage({path:FIG+"fig_memory.png",x:0.4,y:1.85,w:12.6,h:4.4,altText:"A vague follow-up 'and for part-timers?' is rewritten by a history-aware retriever into a standalone query that retrieves the right chunks."});
  footer(s);
  s.addNotes("Memory is what separates a chatbot from a one-shot Q&A box. The subtle problem: retrieval works on the LATEST message, but follow-ups are often meaningless on their own. 'And for part-timers?' embedded by itself retrieves nothing useful — part-timers of what? The fix is a history-aware retriever: before retrieving, the chain uses the chat history plus the new question to rewrite it into a standalone query — 'How many leave days do part-time staff get?' — and THAT is what gets embedded and searched. In LangChain this is create_history_aware_retriever. There are two distinct uses of history here worth separating for students: one is this query-rewriting step so retrieval finds the right chunks; the other is passing the history into the final answer prompt so the response reads naturally in context. We also cap history length — same cost and context-window discipline as Session 26. Without the rewrite step, follow-up questions in a RAG bot fail silently and confusingly.");
})();

/* 10 · EVALUATION */
(()=>{ const s=contentSlide(); title(s,"Evaluation with known questions","Theory · evaluation");
  s.addImage({path:FIG+"fig_evaluation.png",x:0.5,y:1.85,w:12.3,h:4.5,altText:"Five known question-and-answer pairs are run through the bot and each answer and cited source is compared to the expected one, producing a pass/check scorecard."});
  footer(s);
  s.addNotes("'It seemed to work when I tried it' is not evaluation. A RAG system has many moving parts — chunk size, retrieval k, the prompt, the model — and changing any one can silently break answers that used to be right. The lightweight, high-value discipline is a known-question set: write a handful of questions whose correct answer and correct source you already know, run them through the bot, and check two things — did the answer contain the right facts, and did it cite the right source. This gives you a repeatable regression check (a direct callback to Session 25's regression testing, applied to retrieval): re-run it after every change and you'll immediately see if you improved things or broke them. It's deliberately simple — five questions, human-judged — because the goal is to build the HABIT of measuring before shipping, not to stand up a heavyweight eval framework. This exact five-question set is today's homework.");
})();

/* 11 · CHATBOT ARCHITECTURE (bridge) */
(()=>{ const s=contentSlide(); title(s,"Putting it together: the chatbot architecture","Theory → practice · architecture");
  s.addImage({path:FIG+"fig_architecture.png",x:0.5,y:1.85,w:12.4,h:4.4,altText:"Streamlit UI talks to a RAG chain that combines retriever, prompt, LLM and memory, which in turn talks to the Chroma vector store and a swappable LLM; the API key lives only in the app layer."});
  footer(s);
  s.addNotes("This is the bridge from theory to the build. Four components: the Streamlit UI handles the chat and shows sources; the RAG chain is the brain, combining the retriever, the prompt template, the LLM and the memory we just covered; the Chroma vector store is the retrieval layer from Session 27; and the LLM is deliberately drawn as swappable — Gemini today, but the same chain works with OpenAI or a local model by changing one line, which matters for avoiding vendor lock-in and for teams with data-residency constraints. One governance point visible in the diagram, bottom caption: the API key lives ONLY in the app layer (Streamlit secrets) — never exposed to the browser and never committed in notebook output, exactly the discipline from Session 26. In the practical we build the chain first in the notebook, then wrap it in this Streamlit UI.");
})();

/* 12 · PRACTICAL INTRO */
(()=>{ const s=contentSlide(); title(s,"Hands-on: LangChain + Chroma + Streamlit","Practical · setup");
  card(s,0.6,1.85,6.0,4.65);
  s.addText("The plan for the build",{x:0.9,y:2.05,w:5.4,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  bullets(s,[
    "Load the Chroma store from Session 27's corpus.",
    "Write a grounding prompt template.",
    "Build the history-aware retrieval chain.",
    "Return answers WITH their sources.",
    "Wrap it in a Streamlit chat UI."
  ],0.9,2.55,5.4,3.0,15);
  s.addText("Setup (once)",{x:0.9,y:5.55,w:5.4,h:0.4,fontSize:14.5,bold:true,color:TEAL,fontFace:BODY,margin:0});
  s.addText("pip install langchain langchain-chroma langchain-google-genai chromadb streamlit",
    {x:0.9,y:5.95,w:5.4,h:0.6,fontSize:12,color:INK,fontFace:BODY,valign:"top",margin:0});
  card(s,6.9,1.85,5.8,4.65,"EAF4F2");
  s.addText("The LLM — kept swappable",{x:7.2,y:2.05,w:5.2,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  codeBox(s,7.2,2.55,5.2,3.75,[
    {t:"from langchain_google_genai import \\", c:"7FD1C4",s:11},
    {t:"    ChatGoogleGenerativeAI", c:"7FD1C4",s:11},
    {t:"", },
    {t:"llm = ChatGoogleGenerativeAI(", },
    {t:"    model=\"gemini-3.5-flash\",", s:11.5},
    {t:"    temperature=0)", },
    {t:"", },
    {t:"# swap provider by changing", c:"9FB6CC",s:10.5},
    {t:"# this one object only", c:"9FB6CC",s:10.5},
  ]);
  footer(s);
  s.addNotes("Transition to doing. We reuse the retrieval layer from Session 27 wholesale — same corpus, same Chroma store, same embeddings — and add the generation side. Note temperature=0 on the LLM: for a factual, grounded assistant we want deterministic, faithful answers, not creative ones. The right-hand code makes the swappability concrete: the LLM is a single object, so moving from Gemini to OpenAI (ChatOpenAI) or a local model (ChatOllama) is a one-line change, and the rest of the chain is untouched — this is a genuine architectural benefit of LangChain and it matters for vendor-independence and data-residency. Make sure everyone has the Session 27 corpus and their GEMINI_API_KEY set before we start.");
})();

/* 13 · WALKTHROUGH 1 — prompt + chain */
(()=>{ const s=contentSlide(); title(s,"Walkthrough 1: the grounding prompt and the chain","Practical · code");
  card(s,0.6,1.8,6.5,4.75);
  s.addText("A template that forces answers from context",{x:0.9,y:1.98,w:6.0,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  codeBox(s,0.9,2.45,5.95,3.9,[
    {t:"from langchain.chains import \\", c:"7FD1C4",s:10.5},
    {t:"  create_retrieval_chain", c:"7FD1C4",s:10.5},
    {t:"from langchain.chains.combine_documents \\", c:"7FD1C4",s:9.5},
    {t:"  import create_stuff_documents_chain", c:"7FD1C4",s:9.5},
    {t:"", },
    {t:"SYSTEM = (", },
    {t:" \"Answer ONLY from the context. If it's\"", s:10},
    {t:" \" not there, say you don't know.\\n\\n\"", s:10},
    {t:" \"{context}\")", s:10.5},
    {t:"", },
    {t:"prompt = ChatPromptTemplate.from_messages([", s:9.5},
    {t:" (\"system\", SYSTEM),", s:10.5},
    {t:" MessagesPlaceholder(\"chat_history\"),", s:10},
    {t:" (\"human\", \"{input}\")])", s:10.5},
  ]);
  card(s,7.3,1.8,5.4,4.75,"EAF4F2");
  s.addText("What to notice",{x:7.6,y:1.98,w:4.8,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  bullets(s,[
    "The system message is the grounding rule.",
    "{context} is where retrieved chunks land.",
    "MessagesPlaceholder holds the chat history.",
    "This is the prompt template from the theory slide, in code."
  ],7.6,2.5,4.8,3.4,14.5);
  footer(s);
  s.addNotes("First walkthrough: the prompt and the answer-generating half of the chain. The SYSTEM string is the grounding contract from Slide 7 — answer only from context, admit when you don't know — and {context} is the slot LangChain fills with the retrieved chunks. ChatPromptTemplate.from_messages assembles the system rule, a MessagesPlaceholder for chat_history, and the human's input into the final prompt structure. create_stuff_documents_chain (shown fully in the notebook) 'stuffs' the retrieved documents into that {context} slot and calls the LLM; create_retrieval_chain then wires the retriever to it so a question flows: retrieve → stuff into prompt → generate. Keep the code on screen minimal — the notebook has the complete, runnable version with every import.");
})();

/* 14 · WALKTHROUGH 2 — history-aware retriever */
(()=>{ const s=contentSlide(); title(s,"Walkthrough 2: history-aware retrieval + sources","Practical · code");
  card(s,0.6,1.8,6.5,4.75);
  s.addText("Rewrite follow-ups, then answer with sources",{x:0.9,y:1.98,w:6.0,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  codeBox(s,0.9,2.45,5.95,3.9,[
    {t:"from langchain.chains import \\", c:"7FD1C4",s:10},
    {t:"  create_history_aware_retriever", c:"7FD1C4",s:10},
    {t:"", },
    {t:"retriever = vectordb.as_retriever(k=3)", s:10.5},
    {t:"aware = create_history_aware_retriever(", c:"F2C879",s:10.5},
    {t:"    llm, retriever, rewrite_prompt)", s:10.5},
    {t:"", },
    {t:"chain = create_retrieval_chain(", c:"F2C879",s:10.5},
    {t:"    aware, answer_chain)", s:10.5},
    {t:"", },
    {t:"out = chain.invoke({\"input\": q,", s:10},
    {t:"    \"chat_history\": history})", s:10},
    {t:"print(out[\"answer\"])", s:10.5},
    {t:"for d in out[\"context\"]:  # the sources", c:"9FB6CC",s:9.5},
    {t:"    print(d.metadata[\"source\"])", s:10},
  ]);
  card(s,7.3,1.8,5.4,4.75,"EAF4F2");
  s.addText("What to notice",{x:7.6,y:1.98,w:4.8,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  bullets(s,[
    "as_retriever turns the store into a chain step.",
    "history-aware = rewrite the query first.",
    "out[\"answer\"] is the reply; out[\"context\"] the sources.",
    "Sources come straight from chunk metadata."
  ],7.6,2.5,4.8,3.4,14.5);
  footer(s);
  s.addNotes("Second walkthrough: adding memory and surfacing sources. vectordb.as_retriever() turns the Session 27 Chroma store into a retriever object the chain can call. create_history_aware_retriever wraps it with the query-rewriting step from Slide 9 — given chat_history and the new input, it produces a standalone query before retrieving. create_retrieval_chain then combines that history-aware retriever with the answer chain from Walkthrough 1 into the full loop. The payoff is in the output shape: chain.invoke returns a dict where out['answer'] is the generated reply and out['context'] is the list of Document objects that were retrieved — each still carrying its source/section metadata, which is exactly what we display as citations. So memory and citations both fall out of this one structure. Demonstrate a follow-up question live to show the rewrite working.");
})();

/* 15 · WALKTHROUGH 3 — Streamlit UI */
(()=>{ const s=contentSlide(); title(s,"Walkthrough 3: wrap it in a Streamlit chat UI","Practical · code");
  card(s,0.6,1.8,6.5,4.75);
  s.addText("Chat in, answer + sources out",{x:0.9,y:1.98,w:6.0,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  codeBox(s,0.9,2.45,5.95,3.9,[
    {t:"if q := st.chat_input(\"Ask a question\"):", c:"7FD1C4",s:10.5},
    {t:"    st.session_state.history.append(", s:10},
    {t:"        HumanMessage(q))", s:10.5},
    {t:"    out = chain.invoke({", s:10.5},
    {t:"        \"input\": q,", s:10.5},
    {t:"        \"chat_history\": st.session_state.history})", s:9},
    {t:"    st.write(out[\"answer\"])", s:10.5},
    {t:"", },
    {t:"    with st.expander(\"Sources\"):", c:"F2C879",s:10.5},
    {t:"        for d in out[\"context\"]:", s:10.5},
    {t:"            st.caption(d.metadata[\"source\"]", s:10},
    {t:"                + \" · \" + d.metadata[\"section\"])", s:10},
  ]);
  card(s,7.3,1.8,5.4,4.75,"EAF4F2");
  s.addText("What to notice",{x:7.6,y:1.98,w:4.8,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  bullets(s,[
    "chat_input + session_state = a real conversation.",
    "History persists across turns in session_state.",
    "Sources shown in an expander under each answer.",
    "app.py in the pack is the full, runnable version."
  ],7.6,2.5,4.8,3.4,14.5);
  footer(s);
  s.addNotes("Third walkthrough: the UI, reusing the Streamlit primitives from Session 26. st.chat_input captures the question; st.session_state.history holds the conversation across turns (Streamlit reruns the whole script each interaction, so session_state is what gives the bot its memory in the UI); we invoke the chain with the question and the running history, write the answer, and — the citation payoff — list each retrieved chunk's source and section inside a 'Sources' expander beneath the answer. That expander is exactly the homework's 'source display' requirement. The pack's app.py is the complete version with the store loaded once and cached, the personas/prompt wired in, and error handling; this slide is just the essence. Run it live: streamlit run app.py, ask a question, expand the sources, then ask a follow-up.");
})();

/* 16 · MINI-PROJECT */
(()=>{ const s=contentSlide(); title(s,"Mini-project: evaluate the bot with known questions","Practical · mini-project");
  card(s,0.6,1.8,6.5,4.75);
  s.addText("Run five known questions, check answer + source",{x:0.9,y:1.98,w:6.0,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  codeBox(s,0.9,2.45,5.95,3.55,[
    {t:"import json", c:"9FB6CC",s:10.5},
    {t:"evals = json.load(open(", s:10.5},
    {t:"    \"data/eval_set.json\"))[\"questions\"]", s:10},
    {t:"", },
    {t:"for e in evals:", c:"7FD1C4"},
    {t:"    out = chain.invoke({\"input\": e[\"question\"],", s:9.5},
    {t:"        \"chat_history\": []})", s:10},
    {t:"    ans = out[\"answer\"]", s:10.5},
    {t:"    src = out[\"context\"][0].metadata[\"source\"]", s:9.5},
    {t:"    ok = all(k in ans for k in", s:10},
    {t:"        e[\"expected_answer_contains\"])", s:10},
    {t:"    print(e[\"id\"], ok, src==e[\"expected_source\"])", s:9.5},
  ]);
  card(s,7.3,1.8,5.4,4.75,"EAF4F2");
  s.addText("Why it matters",{x:7.6,y:1.98,w:4.8,h:0.4,fontSize:15,bold:true,color:BLUE,fontFace:BODY,margin:0});
  bullets(s,[
    "Each answer fresh (empty history) — a clean test.",
    "Two checks: right facts AND right source.",
    "Re-run after any change to spot regressions.",
    "This is exactly today's homework, done together."
  ],7.6,2.5,4.8,3.2,15);
  s.addText("Stretch: log every failing case with the chunks it retrieved.",
    {x:7.6,y:5.6,w:4.8,h:0.8,fontSize:13,italic:true,bold:true,color:BLUE,fontFace:BODY,valign:"top",margin:0});
  footer(s);
  s.addNotes("The mini-project makes evaluation concrete and previews the homework. We load data/eval_set.json — five questions, each with the facts the answer should contain and the source it should cite — and run each through the chain with an empty chat_history so the tests are independent. Two checks per question: does the answer text contain the expected facts, and does the top retrieved source match the expected document. Print a simple pass/fail table. The value is repeatability: change the chunk size, the k, the prompt, or the model, re-run this cell, and you immediately see whether you helped or hurt — this is regression testing for RAG, the discipline from Session 25 applied here. Keep the checks simple and transparent; the point is the habit. The stretch task — logging the retrieved chunks for failing cases — is how you actually debug a wrong answer: usually the retrieval missed, not the model.");
})();

/* 17 · ASSIGNMENT */
(()=>{ const s=contentSlide(); title(s,"Homework & assignment","Consolidate");
  card(s,0.6,1.8,6.05,4.8);
  s.addText("Homework — due Session 29",{x:0.9,y:2.0,w:5.4,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  s.addText("Add source display and create a five-question evaluation set.",
    {x:0.9,y:2.5,w:5.4,h:0.6,fontSize:15,color:INK,fontFace:BODY,valign:"top",margin:0});
  bullets(s,[
    "Show each answer's source(s) in your chatbot UI.",
    "Write 5 questions with a known answer + source.",
    "Run all 5 through your bot and record pass/fail.",
    "Note any question it got wrong, and why."
  ],0.9,3.2,5.4,2.4,14.5);
  s.addText("Deliverable: the app (with sources) + your eval results.",
    {x:0.9,y:5.8,w:5.4,h:0.5,fontSize:13.5,italic:true,bold:true,color:BLUE,fontFace:BODY,valign:"top",margin:0});
  card(s,6.85,1.8,5.85,4.8,"EAF4F2");
  s.addText("Evaluation rubric",{x:7.15,y:2.0,w:5.2,h:0.4,fontSize:16,bold:true,color:BLUE,fontFace:BODY,margin:0});
  const rubric=[["Sources shown clearly for each answer","25%"],["Five known questions written well","25%"],["Bot run against all five, results recorded","25%"],["Honest analysis of failures + fixes","25%"]];
  let yy=2.55; rubric.forEach(r=>{ s.addShape(p.shapes.ROUNDED_RECTANGLE,{x:7.15,y:yy,w:5.2,h:0.72,rectRadius:0.06,fill:{color:WHITE},line:{type:"none"},shadow:shadow()});
    s.addText(r[0],{x:7.35,y:yy,w:3.95,h:0.72,fontSize:12.5,color:INK,fontFace:BODY,valign:"middle",margin:0});
    s.addText(r[1],{x:11.15,y:yy,w:1.0,h:0.72,fontSize:15,bold:true,color:TEAL,fontFace:BODY,align:"right",valign:"middle",margin:0}); yy+=0.86; });
  s.addText("Stretch: make the bot answer “I don't know” when retrieval finds nothing relevant.",
    {x:7.15,y:6.15,w:5.2,h:0.5,fontSize:12.5,italic:true,color:GREY,fontFace:BODY,valign:"top",margin:0});
  footer(s);
  s.addNotes("The homework matches the brief exactly and extends the mini-project. Part one — source display — is the citation work: surface each answer's source(s) in the UI (the Sources expander from Walkthrough 3 is the minimum). Part two — the five-question eval set — is the discipline: write questions whose correct answer and source you know, run them, record what passed and what didn't, and — most valuable — analyse the failures. Stress that honesty about failures scores full marks; a bot that fails two of five with a clear explanation of why (usually a retrieval miss) demonstrates more understanding than an unexamined 'it worked'. Share the rubric up front. The stretch — a proper 'I don't know' path — is the single most important safety behaviour for a production RAG bot.");
})();

/* 18 · DISCUSSION */
(()=>{ const s=contentSlide(); title(s,"Discussion & reflection","Talk it through");
  const q=[["Q1","What would your bot answer FROM?","Which documents at work would you point a RAG chatbot at first?"],
    ["Q2","How would you show trust?","What would a user need to SEE to trust an AI answer at work?"],
    ["Q3","When should it refuse?","What kinds of questions should your bot decline rather than attempt?"]];
  let x=0.6; const w=3.98, gap=0.19;
  q.forEach(o=>{ card(s,x,1.95,w,4.35); chip(s,x+0.3,2.25,o[0],TEAL);
    s.addText(o[1],{x:x+0.3,y:2.95,w:w-0.6,h:0.9,fontSize:17,bold:true,color:BLUE,fontFace:HEAD,valign:"top",margin:0});
    s.addText(o[2],{x:x+0.3,y:3.95,w:w-0.6,h:2.2,fontSize:14.5,color:INK,fontFace:BODY,valign:"top",margin:0}); x+=w+gap; });
  footer(s);
  s.addNotes("Reserve time for discussion. Q1 makes it personal and seeds the homework corpus choice — push for specifics ('the HR handbook', 'our API docs') rather than 'documents'. Q2 gets at trust design: citations, confidence signals, showing the retrieved text, an 'I don't know' path — what would THIS person's colleagues actually need to act on an AI answer? Q3 is the governance heart: some questions should be declined even if chunks exist — legal or medical advice, anything requiring judgement beyond the document, questions about people's personal data. Capture strong examples for Session 29, where we move toward agents and tool use.");
})();

/* 19 · ETHICS */
(()=>{ const s=contentSlide(); title(s,"Ethics & governance","Use it responsibly");
  const cards=[["A citation must be real","Only ever show a source that was actually retrieved and used — a fabricated citation is worse than none."],
    ["“I don't know” is a feature","A bot that declines when it lacks evidence is safer than one that always answers. Build that path deliberately."],
    ["Answers inherit the corpus","Outdated or biased documents produce outdated or biased answers — with a citation that makes them look authoritative."],
    ["Access control is yours to enforce","The bot can surface anything in the store. Restrict what each user's bot can retrieve at the application layer."]];
  const w=6.0, hgt=2.25, gapx=0.15, gapy=0.2;
  cards.forEach((c,i)=>{ const cx=0.6+(i%2)*(w+gapx), cy=1.9+Math.floor(i/2)*(hgt+gapy);
    card(s,cx,cy,w,hgt); s.addShape(p.shapes.OVAL,{x:cx+0.28,y:cy+0.3,w:0.16,h:0.16,fill:{color:TEAL},line:{type:"none"}});
    s.addText(c[0],{x:cx+0.6,y:cy+0.22,w:w-0.9,h:0.5,fontSize:16,bold:true,color:BLUE,fontFace:HEAD,valign:"top",margin:0});
    s.addText(c[1],{x:cx+0.3,y:cy+0.85,w:w-0.6,h:1.25,fontSize:13.5,color:INK,fontFace:BODY,valign:"top",margin:0}); });
  footer(s);
  s.addNotes("Governance specific to RAG chatbots. (1) Real citations only — if you display '[source]', it must be a chunk that was genuinely retrieved and used, because a confident, cited, wrong answer is the most dangerous output a RAG system can produce. (2) 'I don't know' is a designed feature, not a failure — enforced through the prompt and by checking retrieval returned something relevant; a bot that refuses when it lacks evidence is safer and more trustworthy than one that always produces an answer. (3) Answers inherit the corpus — the bot is only as current, complete and unbiased as the documents behind it, and the citation can lend false authority to stale content, so corpus governance (who updates it, how often) is part of the system. (4) Access control lives in your app — a vector store doesn't know who's allowed to see what; if different users should see different documents, filter retrieval by their permissions in the application layer, or the bot will leak across boundaries. Tie each to a decision they own for their homework bot.");
})();

/* 20 · TAKEAWAYS + NEXT */
(()=>{ const s=p.addSlide(); s.background={color:NAVY};
  s.addText("KEY TAKEAWAYS",{x:0.7,y:0.6,w:8,h:0.4,fontSize:13,color:TEAL,bold:true,charSpacing:2,fontFace:BODY,margin:0});
  s.addText("A RAG chatbot answers from evidence — and proves it",{x:0.68,y:1.0,w:12,h:0.8,fontSize:27,bold:true,color:WHITE,fontFace:HEAD,margin:0});
  const take=[
    "The retriever finds evidence; the generator writes the grounded answer.",
    "The prompt template is where grounding is enforced — answer from context only.",
    "Memory rewrites follow-ups; citations make every answer checkable.",
    "Evaluate with known questions — a repeatable check you re-run after every change."];
  take.forEach((t,i)=>{ const y=2.05+i*0.82;
    s.addShape(p.shapes.ROUNDED_RECTANGLE,{x:0.7,y,w:0.5,h:0.5,rectRadius:0.09,fill:{color:TEAL},line:{type:"none"}});
    s.addText(String(i+1),{x:0.7,y,w:0.5,h:0.5,align:"center",valign:"middle",fontSize:16,bold:true,color:NAVY,fontFace:BODY,margin:0});
    s.addText(t,{x:1.4,y:y-0.03,w:8.1,h:0.6,fontSize:13.5,color:"E4EDF5",fontFace:BODY,valign:"middle",margin:0}); });
  card(s,10.0,2.0,2.75,3.4,"12304F");
  s.addText("NEXT",{x:10.25,y:2.25,w:2.3,h:0.35,fontSize:12,bold:true,color:TEAL,charSpacing:2,fontFace:BODY,margin:0});
  s.addText("Session 29",{x:10.25,y:2.6,w:2.3,h:0.5,fontSize:22,bold:true,color:WHITE,fontFace:HEAD,margin:0});
  s.addText("Agents & Tool Use",{x:10.25,y:3.15,w:2.3,h:0.9,fontSize:15,bold:true,color:TEALL,fontFace:BODY,valign:"top",margin:0});
  s.addText("Let the model decide when to retrieve, calculate or call a tool.",
    {x:10.25,y:3.9,w:2.3,h:1.4,fontSize:12.5,color:"C7D6E6",fontFace:BODY,valign:"top",margin:0});
  s.addText("Homework: add source display and create a five-question evaluation set.",
    {x:0.7,y:6.4,w:11.9,h:0.5,fontSize:13.5,italic:true,color:TEALL,fontFace:BODY,margin:0});
  n++; s.addText(String(n),{x:12.5,y:7.02,w:0.5,h:0.3,fontSize:10,color:"6E86A0",align:"right",margin:0});
  s.addNotes("Recap against the four objectives; ask the room to self-check. Land the headline: a RAG chatbot doesn't just sound right, it answers from retrieved evidence and can show you the source — that's what makes it deployable in a real workplace. The four takeaways are the spine of the session: the loop, the grounding prompt, memory-plus-citations, and evaluation. Preview Session 29: so far the retrieval always happens; next we give the model agency — it decides when to retrieve, when to calculate, when to call an external tool — which is the step from a RAG bot to an agent. Remind them of the homework (source display + five-question eval set) and to bring their own corpus. Thank them and take questions.");
})();

/* 21 · REFERENCES */
(()=>{ const s=contentSlide(); title(s,"References & further reading","Sources");
  card(s,0.6,1.8,12.1,4.9);
  const refs=[
    ["LangChain — Conversational RAG / Q&A with chat history.","create_history_aware_retriever + create_retrieval_chain. docs.langchain.com/oss/python/langchain/rag"],
    ["LangChain — Return sources & cite documents.","Surfacing retrieved documents as citations. docs.langchain.com"],
    ["LangChain — Chroma vector store integration.","as_retriever, similarity_search. docs.langchain.com/oss/python/integrations/vectorstores/chroma"],
    ["Google — Gemini API (ChatGoogleGenerativeAI).","Model + embeddings used by the chain. ai.google.dev/gemini-api/docs"],
    ["Streamlit — Build a basic LLM chat app.","st.chat_input, st.session_state, chat UI. docs.streamlit.io"],
    ["Lewis et al. (2020) — Retrieval-Augmented Generation.","The original RAG paper this whole pattern comes from."],
    ["NextLeap Session 27 — Vector Databases & RAG Foundations.","The retrieval layer this chatbot is built on."]];
  let yy=1.98; refs.forEach((r,i)=>{ s.addText(String(i+1),{x:0.95,y:yy,w:0.4,h:0.6,fontSize:14,bold:true,color:TEAL,fontFace:BODY,valign:"top",margin:0});
    s.addText([{text:r[0]+"  ",options:{bold:true,color:INK,fontSize:13.5}},{text:r[1],options:{color:GREY,fontSize:12.5}}],
      {x:1.4,y:yy,w:11.0,h:0.7,fontFace:BODY,valign:"top",margin:0}); yy+=0.665; });
  footer(s);
  s.addNotes("Point learners to primary, current sources. The LangChain conversational-RAG guide is the authoritative reference for create_history_aware_retriever and create_retrieval_chain used throughout today — note the older ConversationalRetrievalChain is deprecated, so use the current guide. The 'return sources' docs cover the citation pattern in more depth. Chroma and Gemini docs are the retrieval and model layers. The Streamlit chat tutorial covers the UI primitives. Lewis et al. 2020 is the original RAG paper — worth reading for the intuition behind why retrieval plus generation beats either alone. Session 27 is the prerequisite to revisit if the retrieval layer feels shaky.");
})();

p.writeFile({ fileName: "Session_28_Building_a_RAG_Chatbot.pptx" }).then(f=>console.log("Wrote", f, "with", n, "slides"));
