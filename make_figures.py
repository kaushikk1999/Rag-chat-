"""NextLeap-themed figures for Session 28 (Building a RAG Chatbot)."""
import numpy as np, matplotlib.pyplot as plt, matplotlib as mpl
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Circle

NAVY="#0B1F3A"; BLUE="#1E4E8C"; TEAL="#17B2A3"; TEALL="#8FE3D9"
GREY="#5B6B7B"; AMBER="#F2A900"; RED="#D64550"; PURPLE="#6E56CF"; INK="#0B1F3A"
mpl.rcParams.update({"font.family":"DejaVu Sans","font.size":13,"axes.edgecolor":GREY,
    "text.color":INK,"axes.labelcolor":INK,"figure.facecolor":"white"})
FIG="figures/"
def box(ax,x,y,w,h,t,fc,tc="white",fs=13,bold=True):
    ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle="round,pad=0.02,rounding_size=0.09",fc=fc,ec="none"))
    ax.text(x+w/2,y+h/2,t,ha="center",va="center",color=tc,fontsize=fs,fontweight="bold" if bold else "normal")
def arrow(ax,x1,y1,x2,y2,c=GREY,lw=2):
    ax.add_patch(FancyArrowPatch((x1,y1),(x2,y2),arrowstyle="-|>",mutation_scale=15,lw=lw,color=c))

# ---- Fig 1: hero — a chat exchange with a grounded, cited answer ----
fig,ax=plt.subplots(figsize=(6,6));ax.axis("off");ax.set_xlim(0,6);ax.set_ylim(0,6)
ax.add_patch(plt.Rectangle((0,0),6,6,fc=NAVY,ec="none"))
box(ax,1.2,5.05,4.4,0.7,"How many leave days do I get?",BLUE,fs=11)
box(ax,0.35,3.9,4.4,0.7,"And what about part-timers?",BLUE,fs=11)
ax.text(5.55,4.62,"you",ha="right",va="center",color=TEALL,fontsize=9,style="italic")
box(ax,0.4,2.55,5.2,1.05,"Full-time staff get 25 days. Part-timers\naccrue pro-rata by contracted hours. [policy §4]",TEAL,tc=NAVY,fs=10.5)
ax.text(0.5,2.35,"assistant",ha="left",va="center",color=TEALL,fontsize=9,style="italic")
box(ax,0.4,1.15,5.2,0.85,"source: hr_policy.pdf · Leave §4",NAVY,tc=TEALL,fs=10)
ax.add_patch(FancyBboxPatch((0.4,1.15),5.2,0.85,boxstyle="round,pad=0.02,rounding_size=0.09",fc="none",ec=TEAL,lw=1.5))
ax.text(3.0,0.55,"answers from evidence, not memory",ha="center",va="center",color="white",fontsize=11,fontweight="bold")
plt.savefig(FIG+"fig_hero.png",dpi=170,bbox_inches="tight",facecolor=NAVY);plt.close()

# ---- Fig 2: retriever-generation loop ----
fig,ax=plt.subplots(figsize=(11.6,5.0));ax.axis("off");ax.set_xlim(0,11.6);ax.set_ylim(0,5.0)
ax.text(5.8,4.75,"The retriever finds evidence; the generator writes the answer",ha="center",fontsize=14,fontweight="bold",color=NAVY)
box(ax,0.3,3.2,2.2,0.95,"User\nquestion",BLUE,fs=12)
box(ax,3.0,3.2,2.4,0.95,"Retrieve\ntop-k chunks",NAVY,fs=12)
box(ax,5.9,3.2,2.4,0.95,"Build prompt\n(context + question)",TEAL,fs=11.5)
box(ax,8.8,3.2,2.5,0.95,"LLM generates\ngrounded answer",AMBER,tc=NAVY,fs=11.5)
arrow(ax,2.5,3.675,3.0,3.675,lw=2)
arrow(ax,5.4,3.675,5.9,3.675,lw=2)
arrow(ax,8.3,3.675,8.8,3.675,lw=2)
box(ax,3.0,1.5,5.3,0.95,"Chroma vector store\n(the retrieval layer from Session 27)",PURPLE,fs=11.5)
arrow(ax,4.2,3.2,4.2,2.45,c=GREY,lw=1.8)
ax.text(4.35,2.85,"query embedding",fontsize=8.5,color=GREY,style="italic",va="center")
arrow(ax,7.1,2.45,7.1,3.2,c=GREY,lw=1.8)
ax.text(7.25,2.85,"top-k chunks",fontsize=8.5,color=GREY,style="italic",va="center")
box(ax,8.8,1.5,2.5,0.95,"Answer + sources\nto the user",TEALL,tc=NAVY,fs=11)
arrow(ax,10.05,3.2,10.05,2.45,c=GREY,lw=1.8)
ax.text(5.8,0.6,"Every turn runs this loop again — the answer is only ever as good as what was retrieved",
        ha="center",fontsize=9.5,color=GREY,style="italic")
plt.savefig(FIG+"fig_rag_loop.png",dpi=170,bbox_inches="tight");plt.close()

# ---- Fig 3: prompt template anatomy ----
fig,ax=plt.subplots(figsize=(11.0,5.2));ax.axis("off");ax.set_xlim(0,11.0);ax.set_ylim(0,5.2)
ax.text(5.5,4.95,"A prompt template is a form the chain fills in every turn",ha="center",fontsize=14,fontweight="bold",color=NAVY)
rows=[
 ("System instructions",BLUE,"“Answer ONLY from the context below. If it isn't there, say you don't know. Cite the source.”"),
 ("{chat_history}",PURPLE,"earlier turns, so follow-ups make sense"),
 ("{context}",TEAL,"the top-k chunks the retriever just found"),
 ("{question}",AMBER,"what the user just asked"),
]
y=4.05
for label,c,desc in rows:
    tc = NAVY if c in (AMBER,) else "white"
    box(ax,0.4,y-0.62,3.3,0.72,label,c,tc=tc,fs=13)
    ax.text(3.95,y-0.26,desc,ha="left",va="center",fontsize=11,color=INK)
    y-=0.92
ax.text(5.5,0.35,"Same template, new values each turn — this is what keeps answers grounded and consistent",
        ha="center",fontsize=9.5,color=GREY,style="italic")
plt.savefig(FIG+"fig_prompt_template.png",dpi=170,bbox_inches="tight");plt.close()

# ---- Fig 4: citation handling ----
fig,ax=plt.subplots(figsize=(11.0,5.0));ax.axis("off");ax.set_xlim(0,11.0);ax.set_ylim(0,5.0)
ax.text(5.5,4.75,"Citations link each claim back to the chunk it came from",ha="center",fontsize=14,fontweight="bold",color=NAVY)
box(ax,0.4,2.3,5.0,2.0,"",TEALL,tc=NAVY)
ax.text(0.65,3.95,"Assistant answer",fontsize=11,fontweight="bold",color=NAVY,va="center")
ax.text(0.65,3.35,"Full-time staff receive 25 days'\nannual leave [1]. Carry-over is\ncapped at 5 days [2].",fontsize=11,color=NAVY,va="center")
box(ax,6.0,3.35,4.6,0.9,"[1] hr_policy.pdf · Leave §4",NAVY,tc=TEALL,fs=10.5)
box(ax,6.0,2.3,4.6,0.9,"[2] hr_policy.pdf · Leave §4 (carry-over)",NAVY,tc=TEALL,fs=10)
arrow(ax,5.4,3.75,6.0,3.8,c=TEAL,lw=1.8)
arrow(ax,5.4,3.2,6.0,2.75,c=TEAL,lw=1.8)
ax.text(5.5,1.35,"The chunks carry metadata (source, section) — we surface it so the user can verify the answer",
        ha="center",fontsize=10,color=GREY,style="italic")
ax.text(5.5,0.7,"No matching chunk?  →  the assistant should say “I don't know”, not invent a citation",
        ha="center",fontsize=10,color=RED,style="italic",fontweight="bold")
plt.savefig(FIG+"fig_citations.png",dpi=170,bbox_inches="tight");plt.close()

# ---- Fig 5: conversation memory / history-aware retrieval ----
fig,ax=plt.subplots(figsize=(11.2,5.0));ax.axis("off");ax.set_xlim(0,11.2);ax.set_ylim(0,5.0)
ax.text(5.6,4.75,"Memory rewrites a vague follow-up into a standalone query",ha="center",fontsize=14,fontweight="bold",color=NAVY)
box(ax,0.4,3.35,4.6,0.85,"Turn 1: “How many leave days?”",BLUE,fs=11)
box(ax,0.4,2.25,4.6,0.85,"Turn 2: “And for part-timers?”",BLUE,fs=11)
ax.text(0.5,1.75,"vague on its own — 'part-timers' of what?",fontsize=9,color=RED,style="italic")
box(ax,6.1,2.8,4.7,1.1,"Rewritten query:\n“How many leave days do\npart-time staff get?”",PURPLE,fs=11)
arrow(ax,5.0,2.7,6.1,3.1,c=GREY,lw=2)
ax.text(5.55,3.35,"history-aware\nretriever",fontsize=8.5,color=GREY,style="italic",ha="center")
box(ax,6.1,1.15,4.7,0.9,"→ retrieves the RIGHT chunks",TEAL,tc=NAVY,fs=11.5)
arrow(ax,8.45,2.8,8.45,2.05,c=GREY,lw=1.8)
ax.text(5.6,0.5,"Without this step, the retriever searches for just 'part-timers' and misses the leave policy",
        ha="center",fontsize=9.5,color=GREY,style="italic")
plt.savefig(FIG+"fig_memory.png",dpi=170,bbox_inches="tight");plt.close()

# ---- Fig 6: evaluation with known questions ----
fig,ax=plt.subplots(figsize=(11.0,5.0));ax.axis("off");ax.set_xlim(0,11.0);ax.set_ylim(0,5.0)
ax.text(5.5,4.75,"Evaluate with known questions: does the bot still answer them right?",ha="center",fontsize=13.5,fontweight="bold",color=NAVY)
box(ax,0.4,2.6,3.0,1.5,"5 known Q&As\n(question +\nexpected source)",BLUE,fs=11.5)
box(ax,4.0,2.75,2.8,1.2,"Run each\nthrough the bot",TEAL,tc=NAVY,fs=11.5)
box(ax,7.4,2.75,3.2,1.2,"Compare answer &\ncited source",AMBER,tc=NAVY,fs=11)
arrow(ax,3.4,3.35,4.0,3.35,lw=2)
arrow(ax,6.8,3.35,7.4,3.35,lw=2)
# scorecard
box(ax,1.2,0.5,8.6,1.6,"",TEALL,tc=NAVY)
checks=[("Q1  leave days","pass",TEAL),("Q2  lost laptop","pass",TEAL),
        ("Q3  parental","pass",TEAL),("Q4  mileage","check",AMBER),("Q5  remote days","pass",TEAL)]
xx=1.55
for label,mark,c in checks:
    ax.text(xx,1.75,label,fontsize=9.5,color=NAVY,va="center")
    sym = "✓" if mark=="pass" else "?"
    ax.add_patch(Circle((xx+0.15,1.15),0.18,color=c))
    ax.text(xx+0.15,1.15,sym,ha="center",va="center",color="white",fontsize=12,fontweight="bold")
    xx+=1.7
ax.text(5.5,0.72,"a repeatable check you re-run after every change to chunking, prompt, or model",
        ha="center",fontsize=9.5,color=GREY,style="italic")
plt.savefig(FIG+"fig_evaluation.png",dpi=170,bbox_inches="tight");plt.close()

# ---- Fig 7: full chatbot architecture ----
fig,ax=plt.subplots(figsize=(11.2,5.0));ax.axis("off");ax.set_xlim(0,11.2);ax.set_ylim(0,5.0)
ax.text(5.6,4.75,"The whole chatbot: UI, chain, retrieval and model",ha="center",fontsize=14,fontweight="bold",color=NAVY)
box(ax,0.4,2.7,2.5,1.2,"Streamlit UI\n(chat + sources)",BLUE,fs=11)
box(ax,3.5,2.7,3.0,1.2,"RAG chain\n(retriever + prompt\n+ LLM + memory)",NAVY,fs=11)
box(ax,7.1,3.55,3.7,0.85,"Chroma vector store",PURPLE,fs=11.5)
box(ax,7.1,2.35,3.7,0.85,"LLM (Gemini / swappable)",AMBER,tc=NAVY,fs=11)
arrow(ax,2.9,3.3,3.5,3.3,lw=2);arrow(ax,3.5,3.05,2.9,3.05,lw=2)
arrow(ax,6.5,3.5,7.1,3.85,lw=2);arrow(ax,7.1,3.7,6.5,3.35,lw=2)
arrow(ax,6.5,3.15,7.1,2.75,lw=2);arrow(ax,7.1,2.6,6.5,3.0,lw=2)
box(ax,3.5,0.9,3.0,0.85,"session memory\n(chat history)",TEALL,tc=NAVY,fs=10.5)
arrow(ax,5.0,2.7,5.0,1.75,c=GREY,lw=1.8)
ax.text(5.6,0.4,"The API key lives only in the app layer — never in the browser or the notebook output",
        ha="center",fontsize=9.5,color=GREY,style="italic")
plt.savefig(FIG+"fig_architecture.png",dpi=170,bbox_inches="tight");plt.close()

import os
print("figures:",sorted(f for f in os.listdir(FIG) if f.endswith(".png")))
