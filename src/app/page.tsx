"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, Archive, ArrowDownToLine, ArrowUpRight, BrainCircuit, Check, ChevronDown,
  CircleHelp, FileText, FolderKanban, LayoutDashboard, ListTodo, Plus, Search,
  Settings2, ShieldCheck, Sparkles, Trash2, X
} from "lucide-react";

type Project = { id: string; name: string; description: string; createdAt: string };
type ItemKind = "task" | "note" | "decision" | "dossier" | "memory";
type WorkItem = {
  id: string; projectId: string; kind: ItemKind; title: string; body: string;
  status: "open" | "in_progress" | "done" | "archived"; createdAt: string; sourceUrl?: string;
  confidence?: "confirmed" | "probable" | "unverified" | "assumption";
};
type Store = { projects: Project[]; items: WorkItem[]; activeProjectId: string };

const STORAGE_KEY = "mio-workspace-v1";
const starter: Store = { projects: [], items: [], activeProjectId: "" };

function normalizeStore(value: unknown): Store | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<Store>;
  if (!Array.isArray(candidate.projects) || !Array.isArray(candidate.items)) return null;

  const projects: Project[] = [];
  const projectIds = new Set<string>();
  for (const raw of candidate.projects) {
    if (!raw || typeof raw !== "object") return null;
    const project = raw as Partial<Project>;
    if (typeof project.id !== "string" || !project.id || projectIds.has(project.id)) return null;
    if (typeof project.name !== "string" || !project.name.trim()) return null;
    if (typeof project.description !== "string" || typeof project.createdAt !== "string") return null;
    if (Number.isNaN(Date.parse(project.createdAt))) return null;
    projectIds.add(project.id);
    projects.push(project as Project);
  }

  const items: WorkItem[] = [];
  const itemIds = new Set<string>();
  const kinds: ItemKind[] = ["task", "note", "decision", "dossier", "memory"];
  const statuses: WorkItem["status"][] = ["open", "in_progress", "done", "archived"];
  for (const raw of candidate.items) {
    if (!raw || typeof raw !== "object") return null;
    const item = raw as Partial<WorkItem>;
    if (typeof item.id !== "string" || !item.id || itemIds.has(item.id)) return null;
    if (typeof item.projectId !== "string" || !projectIds.has(item.projectId)) return null;
    if (!kinds.includes(item.kind as ItemKind) || !statuses.includes(item.status as WorkItem["status"])) return null;
    if (typeof item.title !== "string" || !item.title.trim() || typeof item.body !== "string") return null;
    if (typeof item.createdAt !== "string" || Number.isNaN(Date.parse(item.createdAt))) return null;
    if (item.sourceUrl !== undefined && typeof item.sourceUrl !== "string") return null;
    const confidences = ["confirmed", "probable", "unverified", "assumption"];
    if (item.confidence !== undefined && !confidences.includes(item.confidence)) return null;
    if (typeof item.sourceUrl === "string" && item.sourceUrl.trim()) {
      try {
        const url = new URL(item.sourceUrl);
        if (url.protocol !== "http:" && url.protocol !== "https:") return null;
      } catch { return null; }
    }
    itemIds.add(item.id);
    items.push({ ...(item as WorkItem), sourceUrl: item.sourceUrl ?? "", confidence: item.confidence ?? "unverified" });
  }

  const activeProjectId = typeof candidate.activeProjectId === "string" && projectIds.has(candidate.activeProjectId)
    ? candidate.activeProjectId
    : (projects[0]?.id ?? "");
  return { projects, items, activeProjectId };
}

const kindLabel: Record<ItemKind, string> = { task: "Tâche", note: "Note", decision: "Décision", dossier: "Dossier", memory: "Mémoire" };
const confidenceLabel = { confirmed: "Confirmée", probable: "Probable", unverified: "À vérifier", assumption: "Hypothèse" };
const statusLabel = { open: "À faire", in_progress: "En cours", done: "Terminée", archived: "Archivée" };

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function MioHome() {
  const [store, setStore] = useState<Store>(starter);
  const [ready, setReady] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | ItemKind>("all");
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [kind, setKind] = useState<ItemKind>("task");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [confidence, setConfidence] = useState<"confirmed" | "probable" | "unverified" | "assumption">("unverified");
  const [showComposer, setShowComposer] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        let parsed: Store | null = null;
        try {
          parsed = normalizeStore(JSON.parse(raw));
        } catch {
          parsed = null;
        }
        if (parsed) {
          setStore(parsed);
        } else {
          const recoveryKey = `${STORAGE_KEY}.recovery-${Date.now()}`;
          try {
            localStorage.setItem(recoveryKey, raw);
            setNotice("Données locales invalides : une copie de secours a été conservée avant le redémarrage de l’espace.");
          } catch {
            setNotice("Données locales invalides et copie de secours impossible. Exporte ou récupère les données avant toute nouvelle saisie.");
          }
        }
      }
    } catch {
      setNotice("Les anciennes données locales n’ont pas pu être lues.");
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      setNotice("Stockage local indisponible ou saturé. Exporte une sauvegarde avant de continuer.");
    }
  }, [store, ready]);

  const activeProject = store.projects.find(p => p.id === store.activeProjectId) ?? null;
  const projectItems = useMemo(
    () => store.items.filter(item => item.projectId === store.activeProjectId),
    [store.items, store.activeProjectId]
  );
  const visibleItems = useMemo(() => projectItems.filter(item => {
    const matchesKind = filter === "all" || item.kind === filter;
    const text = `${item.title} ${item.body}`.toLocaleLowerCase("fr");
    return matchesKind && (!search.trim() || text.includes(search.toLocaleLowerCase("fr")));
  }), [projectItems, filter, search]);

  const openTasks = store.items.filter(item => item.kind === "task" && item.status !== "done" && item.status !== "archived").length;
  const doneTasks = store.items.filter(item => item.kind === "task" && item.status === "done").length;

  function addProject() {
    const name = projectName.trim();
    if (!name) return;
    const project = { id: makeId(), name, description: projectDescription.trim(), createdAt: new Date().toISOString() };
    setStore(current => ({ ...current, projects: [project, ...current.projects], activeProjectId: project.id }));
    setProjectName(""); setProjectDescription(""); setShowProjectForm(false); setNotice("Espace projet créé.");
  }

  function addItem() {
    if (!activeProject || !title.trim()) return;
    const cleanSource = sourceUrl.trim();
    if (cleanSource) {
      try {
        const url = new URL(cleanSource);
        if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("protocol");
      } catch {
        setNotice("La référence doit être une adresse web valide commençant par https:// ou http://.");
        return;
      }
    }
    const item: WorkItem = {
      id: makeId(), projectId: activeProject.id, kind, title: title.trim(), body: body.trim(),
      status: "open", createdAt: new Date().toISOString(), sourceUrl: cleanSource,
      confidence: kind === "memory" ? confidence : undefined,
    };
    setStore(current => ({ ...current, items: [item, ...current.items] }));
    setTitle(""); setBody(""); setSourceUrl(""); setConfidence("unverified"); setShowComposer(false); setNotice(`${kindLabel[kind]} enregistrée.`);
  }

  function updateStatus(itemId: string, status: WorkItem["status"]) {
    setStore(current => ({ ...current, items: current.items.map(item => item.id === itemId ? { ...item, status } : item) }));
  }

  function deleteItem(itemId: string) {
    setStore(current => ({ ...current, items: current.items.filter(item => item.id !== itemId) }));
  }

  function deleteProject(projectId: string) {
    const project = store.projects.find(p => p.id === projectId);
    if (!project || !window.confirm(`Supprimer « ${project.name} » et tous ses éléments ? Cette action est irréversible sur cet appareil.`)) return;
    const remaining = store.projects.filter(p => p.id !== projectId);
    setStore(current => ({
      projects: remaining,
      items: current.items.filter(item => item.projectId !== projectId),
      activeProjectId: current.activeProjectId === projectId ? (remaining[0]?.id ?? "") : current.activeProjectId,
    }));
    setNotice("Espace projet supprimé.");
  }

  function exportData() {
    const blob = new Blob([JSON.stringify({ ...store, exportedAt: new Date().toISOString(), format: "mio-workspace-v1" }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `mio-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click(); URL.revokeObjectURL(url);
    setNotice("Export JSON préparé.");
  }

  function importData(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = normalizeStore(JSON.parse(String(reader.result)));
        if (!imported) throw new Error("invalid backup");
        if (window.confirm("Remplacer les données Mio présentes sur cet appareil par cette sauvegarde ?")) {
          setStore(imported); setNotice("Sauvegarde importée.");
        }
      } catch {
        setNotice("Fichier invalide : aucune donnée n’a été modifiée.");
      }
    };
    reader.readAsText(file);
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <a className="brand" href="#" aria-label="Mio accueil"><span className="brand-mark"><BrainCircuit size={20}/></span><span className="brand-name">MIO<span>WORKSPACE</span></span></a>
        <div className="nav-caption">ESPACE PERSONNEL</div>
        <button className="nav-link active"><LayoutDashboard size={17}/> Vue d’ensemble</button>
        <button className="nav-link" onClick={() => setShowProjectForm(true)}><FolderKanban size={17}/> Projets <Plus className="nav-plus" size={15}/></button>
        <div className="nav-caption project-caption">MES PROJETS <span>{store.projects.length}</span></div>
        <div className="project-list">
          {store.projects.map(project => (
            <button key={project.id} className={`project-link ${project.id === store.activeProjectId ? "selected" : ""}`} onClick={() => { setStore(current => ({ ...current, activeProjectId: project.id })); setMobileNav(false); }}>
              <span className="project-dot"/><span className="project-name">{project.name}</span>
            </button>
          ))}
          {store.projects.length === 0 && <p className="sidebar-empty">Tes espaces apparaîtront ici.</p>}
        </div>
        <div className="sidebar-bottom"><div className="privacy-line"><ShieldCheck size={15}/> Données locales privées</div><div className="sidebar-version">MIO · FONDATION 0.1</div></div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(v => !v)} aria-label="Menu"><ChevronDown size={18}/></button>
          <div className="breadcrumbs"><span>Mon espace</span><span className="crumb-sep">/</span><strong>{activeProject?.name ?? "Vue d’ensemble"}</strong></div>
          <div className="top-actions">
            <label className="icon-action import-action" title="Importer une sauvegarde"><ArrowUpRight size={16}/><input type="file" accept="application/json,.json" onChange={e => { importData(e.target.files?.[0]); e.currentTarget.value = ""; }}/></label>
            <button className="icon-action" onClick={exportData} title="Exporter mes données"><ArrowDownToLine size={16}/></button>
            <span className="profile-chip">M</span>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div><div className="eyebrow"><Sparkles size={14}/> TON CENTRE DE CONTINUITÉ</div><h1>Bonjour. <span>Je suis Mio.</span></h1><p>Un espace pour garder le fil, clarifier les décisions et faire avancer chaque projet sans mélanger les dossiers.</p></div>
            <div className="welcome-symbol"><BrainCircuit size={34}/><span className="pulse pulse-one"/><span className="pulse pulse-two"/></div>
          </section>

          {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Fermer"><X size={14}/></button></div>}

          <section className="metrics">
            <article className="metric-card"><div className="metric-icon"><FolderKanban size={17}/></div><span>Espaces projets</span><strong>{store.projects.length}</strong><small>Projets séparés</small></article>
            <article className="metric-card"><div className="metric-icon"><ListTodo size={17}/></div><span>Actions ouvertes</span><strong>{openTasks}</strong><small>À traiter ou en cours</small></article>
            <article className="metric-card"><div className="metric-icon"><Check size={17}/></div><span>Actions terminées</span><strong>{doneTasks}</strong><small>Historique conservé</small></article>
            <article className="metric-card"><div className="metric-icon"><FileText size={17}/></div><span>Éléments enregistrés</span><strong>{store.items.length}</strong><small>Notes, décisions, tâches</small></article>
          </section>

          {!activeProject ? (
            <section className="empty-start">
              <div className="empty-icon"><FolderKanban size={25}/></div><h2>Commençons par un espace de travail.</h2>
              <p>Crée un projet pour y rassembler ses dossiers, ses notes, ses décisions et ses prochaines actions. Chaque espace reste indépendant.</p>
              <button className="primary-button" onClick={() => setShowProjectForm(true)}><Plus size={16}/> Créer mon premier projet</button>
            </section>
          ) : (
            <>
              <section className="project-heading">
                <div><div className="eyebrow">ESPACE ACTIF</div><h2>{activeProject.name}</h2><p>{activeProject.description || "Aucune description pour le moment."}</p></div>
                <button className="subtle-danger" onClick={() => deleteProject(activeProject.id)}><Trash2 size={14}/> Supprimer le projet</button>
              </section>
              <section className="work-toolbar">
                <div className="search-box"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher dans ce projet…"/></div>
                <div className="filter-group">
                  {(["all", "task", "note", "decision", "dossier", "memory"] as const).map(value => <button key={value} className={filter === value ? "filter-active" : ""} onClick={() => setFilter(value)}>{value === "all" ? "Tout" : kindLabel[value]}</button>)}
                </div>
                <button className="primary-button add-button" onClick={() => setShowComposer(true)}><Plus size={16}/> Ajouter</button>
              </section>
              <section className="items-panel">
                <div className="panel-title"><div><h3>Fil de travail</h3><p>Notes, tâches et décisions de cet espace uniquement.</p></div><span>{visibleItems.length} élément{visibleItems.length > 1 ? "s" : ""}</span></div>
                {visibleItems.length === 0 ? (
                  <div className="empty-items"><CircleHelp size={23}/><strong>{projectItems.length === 0 ? "Le dossier est encore vide." : "Aucun résultat."}</strong><p>{projectItems.length === 0 ? "Ajoute une première note, une tâche ou une décision." : "Modifie ta recherche ou ton filtre."}</p></div>
                ) : (
                  <div className="item-list">{visibleItems.map(item => (
                    <article className="work-item" key={item.id}>
                      <div className={`kind-badge ${item.kind}`}>{kindLabel[item.kind]}</div>
                      <div className="item-copy"><strong>{item.title}</strong>{item.body && <p>{item.body}</p>}{item.sourceUrl && <a className="source-link" href={item.sourceUrl} target="_blank" rel="noreferrer">Consulter la référence ↗</a>}{item.kind === "memory" && <span className={`confidence-tag confidence-${item.confidence ?? "unverified"}`}>{confidenceLabel[item.confidence ?? "unverified"]}</span>}<small>{new Date(item.createdAt).toLocaleString("fr-FR")} · {statusLabel[item.status]}</small></div>
                      {item.kind === "task" && <select aria-label="Statut de la tâche" value={item.status} onChange={e => updateStatus(item.id, e.target.value as WorkItem["status"])}><option value="open">À faire</option><option value="in_progress">En cours</option><option value="done">Terminée</option><option value="archived">Archivée</option></select>}
                      <button className="delete-item" onClick={() => deleteItem(item.id)} title="Supprimer cet élément" aria-label="Supprimer"><Trash2 size={15}/></button>
                    </article>
                  ))}</div>
                )}
              </section>
            </>
          )}

          <section className="principles">
            <div><ShieldCheck size={17}/><div><strong>Espaces cloisonnés</strong><span>La recherche et les éléments affichés restent limités au projet actif.</span></div></div>
            <div><Archive size={17}/><div><strong>Sauvegarde maîtrisée</strong><span>Import et export JSON pour garder une copie de tes données.</span></div></div>
            <div><Activity size={17}/><div><strong>Transparence</strong><span>Cette version ne prétend pas accéder aux conversations ni aux comptes externes.</span></div></div>
          </section>
          <footer className="footer"><span>MIO WORKSPACE · VERSION 0.1</span><span>Fondation locale · synchronisation distante non activée</span></footer>
        </div>
      </section>

      {showProjectForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowProjectForm(false); }}><section className="modal-card"><div className="modal-head"><div><span className="eyebrow">NOUVEL ESPACE</span><h2>Créer un projet</h2></div><button className="icon-action" onClick={() => setShowProjectForm(false)} aria-label="Fermer"><X size={17}/></button></div><label>Nom du projet<input autoFocus value={projectName} onChange={e => setProjectName(e.target.value)} onKeyDown={e => e.key === "Enter" && addProject()} placeholder="Ex. GENESIS, recherche, dossier…"/></label><label>Description<textarea rows={3} value={projectDescription} onChange={e => setProjectDescription(e.target.value)} placeholder="À quoi sert cet espace ?"/></label><div className="modal-actions"><button className="secondary-button" onClick={() => setShowProjectForm(false)}>Annuler</button><button className="primary-button" onClick={addProject} disabled={!projectName.trim()}><Plus size={15}/> Créer l’espace</button></div></section></div>}

      {showComposer && activeProject && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowComposer(false); }}><section className="modal-card"><div className="modal-head"><div><span className="eyebrow">CAPTURER UNE INFORMATION</span><h2>Ajouter au projet</h2></div><button className="icon-action" onClick={() => setShowComposer(false)} aria-label="Fermer"><X size={17}/></button></div><div className="kind-picker">{(["task", "note", "decision", "dossier", "memory"] as const).map(value => <button key={value} className={kind === value ? "kind-selected" : ""} onClick={() => setKind(value)}>{kindLabel[value]}</button>)}</div>{kind === "memory" && <label>Fiabilité de cette mémoire<select value={confidence} onChange={e => setConfidence(e.target.value as typeof confidence)}><option value="confirmed">Confirmée</option><option value="probable">Probable</option><option value="unverified">À vérifier</option><option value="assumption">Hypothèse</option></select></label>}<label>Titre<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Un titre précis et facile à retrouver"/></label><label>Contexte et détails<textarea rows={5} value={body} onChange={e => setBody(e.target.value)} placeholder="Contexte, contenu, décision prise ou prochaine étape…"/></label><label>Référence web (facultatif)<input type="url" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} placeholder="https://…"/></label><div className="modal-actions"><button className="secondary-button" onClick={() => setShowComposer(false)}>Annuler</button><button className="primary-button" onClick={addItem} disabled={!title.trim()}>Enregistrer</button></div></section></div>}
    </main>
  );
}