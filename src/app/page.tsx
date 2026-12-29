"use client";

import { useEffect, useMemo, useState } from "react";
import { getMioSupabaseClient } from "../lib/mio-supabase";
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

// Initial catalogue of the user's distinct workspaces. These are project indexes,
// not imported conversation transcripts or copies of external project resources.
const seedProjects: Project[] = [
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5001", name: "GENESIS CORE — Mio", description: "Projet prioritaire : construire Mio comme compagnon de travail dans ChatGPT, coordonné par CORE. Continuité, analyse, organisation, suivi et vérification des projets et livrables traités ici. Le Benchmark historique reste préservé en archive ; ne pas mélanger les fondations.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5002", name: "EduConnect", description: "SaaS scolaire multi-établissements au Maroc : direction, enseignants, parents et élèves. Dépôt, base Supabase, données et déploiements strictement dédiés à EduConnect.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5003", name: "Riad El Malaika", description: "Audit et gestion financière de la crèche et de l’école primaire Riad El Malaika. Dossier indépendant, avec ses propres ressources et décisions.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5004", name: "WA Business AI", description: "Assistant commercial WhatsApp IA pour le marché marocain : français, arabe et darija, prise de commandes, relance de prospects et rendez-vous. Projet indépendant de GENESIS.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5005", name: "Léo", description: "Compagnon virtuel pour enfants : lionceau doré en 3D, présence autonome, voix masculine chaleureuse et univers savane. Projet séparé de Mio et de WA Business AI.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5006", name: "PlanningPZAS", description: "Application de planning Excel. Cloisonnement absolu : ne jamais réutiliser ou connecter les dépôts GitHub, bases, fichiers, comptes, clés ou ressources des autres projets.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5007", name: "Gestion de stock Excel", description: "Classeur de gestion des stocks alimentaires pour 3 à 5 dépôts, avec entrées, sorties, automatisations, contrôles et tableau de bord. Sans gestion des lots ni des dates de péremption.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5008", name: "Studio vidéo arabe — العم بشير", description: "Création de chansons et vidéos poétiques en arabe littéraire, avec personnages 3D cohérents et préparation des scènes et éléments de production.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5009", name: "Syndic de copropriété", description: "Dossier documentaire relatif aux assemblées générales, au quorum, au changement des représentants et aux procès-verbaux de copropriété.", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "7e2f3b1a-9c44-4d2f-8a10-1c2d3e4f5010", name: "GENESIS Benchmark — archive", description: "Espace de référence uniquement pour conserver la trace de l’ancien Benchmark et de son archive datée. Ne pas confondre avec GENESIS CORE — Mio ni modifier l’archive sans décision explicite.", createdAt: "2026-12-29T00:00:00.000Z" },
];

// First continuity notes: grounded summaries, not imported source documents.
// Stable IDs make this enrichment idempotent and preserve user-created content.
const seedItems: WorkItem[] = [
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6001", projectId: seedProjects[0].id, kind: "dossier", title: "Mandat de Mio et règles de continuité", body: "Mio est le compagnon de travail numérique au sein de GENESIS, coordonné par CORE. Mission : retrouver le contexte déjà disponible dans ChatGPT, organiser les dossiers, suivre les décisions, vérifier les livrables et faire progresser le travail. Priorité à Mio dans GENESIS. Ne pas mélanger les projets. Audit avant modification ; préserver main ; travailler sur mio-preview ; aucune dépense ou API payante sans accord. Cette note est une synthèse de continuité, pas un import de conversations.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6002", projectId: seedProjects[1].id, kind: "dossier", title: "Vision produit et état de continuité — EduConnect", body: "SaaS scolaire multi-établissements pour le Maroc, avec français par défaut, arabe/RTL et anglais. Périmètre : maternelle et primaire ; direction, enseignants, parents et élèves. Le dépôt de référence indiqué est mgharfaouisaad-cmyk/atlas-school-bridge et la base dédiée porte le projet Supabase ocvhqnlmcufujmtroit. Priorités mémorisées : audit avant correction, module enseignant, présence, devoirs, évaluations et emploi du temps ; préserver /dashboard et isoler strictement les ressources. Ne pas confondre avec GENESIS ou Mio.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6003", projectId: seedProjects[2].id, kind: "dossier", title: "Périmètre de l’audit — Riad El Malaika", body: "Dossier indépendant couvrant la crèche Riad El Malaika et l’école primaire Riad El Malaika. Orientation retenue : dépenses exclusivement communes. La poursuite doit rester centrée sur l’audit financier, la traçabilité et la vérification des données avant toute publication ou évolution fonctionnelle. Dépôt mentionné : mgharfaouisaad-cmyk/Riadelmalaika-. Ne pas réutiliser les données ou ressources d’EduConnect.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6004", projectId: seedProjects[3].id, kind: "dossier", title: "Positionnement initial — WA Business AI", body: "Assistant commercial WhatsApp pour le marché marocain, en français, arabe et darija. Cas d’usage prioritaires : prise de commandes, relance de prospects et prise de rendez-vous. Projet séparé de GENESIS et de Léo. Contrainte financière explicitement posée : démarrer sans achat ni dépense supplémentaire ; vérifier les prérequis Meta/WhatsApp et le compte marchand avant toute mise en production.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6005", projectId: seedProjects[4].id, kind: "dossier", title: "Direction artistique et objectif de Léo", body: "Léo est un lionceau virtuel doré, en 3D réaliste mais attachant, destiné aux enfants. Caractère joueur, malicieux et affectueux ; voix masculine chaleureuse ; univers savane. Vision : présence plein écran et autonome, d’abord sur iPhone, avec un résultat réellement visible et testable. Léo reste indépendant de Mio, de GENESIS et de WA Business AI. Priorité de reprise à arbitrer selon la priorité actuelle donnée à Mio.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6006", projectId: seedProjects[5].id, kind: "dossier", title: "Règle d’isolation absolue — PlanningPZAS", body: "Application de planning Excel. Ce projet doit rester strictement isolé de tous les autres travaux : aucun dépôt GitHub, base Supabase, fichier, compte, clé, configuration ou ressource ne doit être réutilisé, modifié ou connecté. Créer et utiliser uniquement des ressources dédiées à PlanningPZAS, après validation explicite des choix nécessaires.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6007", projectId: seedProjects[6].id, kind: "dossier", title: "Spécification de base — Gestion de stock Excel", body: "Classeur Excel Desktop pour produits alimentaires, avec 3 à 5 dépôts, suivi des entrées et sorties, automatisations, contrôles et tableau de bord. Pas de gestion des lots ni des dates de péremption. Une première approche Office Script tout-en-un avait échoué ; reprendre par étapes vérifiables plutôt que réintroduire un script monolithique.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6008", projectId: seedProjects[7].id, kind: "dossier", title: "Bible de production — العم بشير", body: "Projet de studio vidéo pour chansons et récits poétiques en arabe littéraire. Direction souhaitée : personnages cohérents en 3D, références visuelles professionnelles, vues multi-angles et continuité stricte de l’identité du personnage dans Kling. Le personnage central travaillé est العم بشير. Les scènes et prolongements vidéo doivent respecter cette bible visuelle.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6009", projectId: seedProjects[8].id, kind: "dossier", title: "Dossier d’assemblée générale et de syndic", body: "Dossier documentaire relatif à la copropriété au Maroc. Points déjà travaillés : première assemblée du 8 novembre 2026 sans quorum, seconde assemblée prévue le 29 novembre 2026, changement des représentants avec un président (appartement 14) et un adjoint (appartement 8), ainsi qu’une clause de discussion et d’approbation des points financiers. Toute rédaction finale doit rester fidèle aux décisions effectivement votées.", status: "in_progress", createdAt: "2026-12-29T00:00:00.000Z" },
  { id: "8f3b3a10-9c44-4d2f-8a10-1c2d3e4f6010", projectId: seedProjects[9].id, kind: "dossier", title: "Périmètre de l’archive — GENESIS Benchmark", body: "Espace de référence en lecture seule pour l’ancien Benchmark/EnterOS. Préserver les fondations existantes et la copie d’archive datée ; ne pas confondre ce dossier avec GENESIS CORE — Mio. Le projet historique est associé au dépôt mgharfaouisaad-cmyk/genesis-benchmark ; la trajectoire CORE/Mio doit rester distincte et ne pas écraser l’archive.", status: "archived", createdAt: "2026-12-29T00:00:00.000Z" },
];

function withSeedProjects(store: Store): Store {
  const existingProjects = new Set(store.projects.map(project => project.id));
  const additions = seedProjects.filter(project => !existingProjects.has(project.id));
  const projects = [...store.projects, ...additions];
  const existingItems = new Set(store.items.map(item => item.id));
  const itemAdditions = seedItems.filter(item => !existingItems.has(item.id));
  return {
    ...store,
    projects,
    items: [...store.items, ...itemAdditions],
    activeProjectId: store.activeProjectId || projects[0]?.id || "",
  };
}

const starter: Store = withSeedProjects({ projects: [], items: [], activeProjectId: "" });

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
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [authUser, setAuthUser] = useState<{ id: string; email?: string } | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudBusy, setCloudBusy] = useState(false);
  const [showAuthPanel, setShowAuthPanel] = useState(false);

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
          // Upgrade existing local workspaces by adding the catalogue once, without deleting user-created data.
          setStore(withSeedProjects(parsed));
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


  useEffect(() => {
    let listener: any;
    try {
      const supabase = getMioSupabaseClient();
      supabase.auth.getSession().then(({ data }: any) => {
        setAuthUser(data.session?.user ? { id: data.session.user.id, email: data.session.user.email } : null);
      }).catch(() => setNotice("Mode local actif. La synchronisation Cloud sera disponible lorsque sa configuration sera prête."));
      const subscription = supabase.auth.onAuthStateChange((_event: string, session: any) => {
        setAuthUser(session?.user ? { id: session.user.id, email: session.user.email } : null);
        if (!session?.user) setCloudReady(false);
      });
      listener = subscription.data;
    } catch {
      setNotice("Mode local actif. Aucun compte n’est nécessaire pour utiliser Mio sur cet appareil.");
    }
    return () => listener?.subscription?.unsubscribe();
  }, []);

  async function submitAuth() {
    if (!authEmail.trim() || !authPassword) return;
    setAuthBusy(true);
    let supabase;
    try { supabase = getMioSupabaseClient(); } catch (error) {
      setAuthBusy(false);
      setNotice(error instanceof Error ? error.message : "Cloud indisponible.");
      return;
    }
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email: authEmail.trim(), password: authPassword })
      : await supabase.auth.signInWithPassword({ email: authEmail.trim(), password: authPassword });
    setAuthBusy(false);
    if (result.error) {
      setNotice(result.error.message);
      return;
    }
    if (authMode === "signup" && !result.data.session) {
      setNotice("Compte créé. Vérifie ton adresse e-mail pour confirmer l’inscription, puis connecte-toi.");
    } else {
      setNotice("Connexion sécurisée établie.");
    }
  }

  async function loadCloud(userId: string) {
    const supabase = getMioSupabaseClient();
    setCloudBusy(true);
    setCloudReady(false);
    const [projectsRes, workRes, dossiersRes, memoriesRes] = await Promise.all([
      supabase.from("projects").select("*").eq("owner_id", userId).order("updated_at", { ascending: false }),
      supabase.from("work_items").select("*").eq("owner_id", userId).order("created_at", { ascending: false }),
      supabase.from("dossiers").select("*").eq("owner_id", userId).order("created_at", { ascending: false }),
      supabase.from("memories").select("*").eq("owner_id", userId).order("created_at", { ascending: false }),
    ]);
    const error = projectsRes.error || workRes.error || dossiersRes.error || memoriesRes.error;
    if (error) {
      setCloudBusy(false);
      setNotice("Lecture Cloud impossible : " + error.message);
      return;
    }
    const remoteProjects = (projectsRes.data ?? []).map((p: any) => ({
      id: p.id, name: p.name, description: p.description ?? "", createdAt: p.created_at,
    }));
    const projectIds = new Set(remoteProjects.map((p: Project) => p.id));
    const remoteItems: WorkItem[] = [
      ...(workRes.data ?? []).map((item: any) => ({
        id: item.id, projectId: item.project_id, kind: item.kind,
        title: item.title, body: item.content ?? "",
        status: item.status === "completed" ? "done" : item.status,
        createdAt: item.created_at, sourceUrl: item.metadata?.sourceUrl ?? "",
      })),
      ...(dossiersRes.data ?? []).map((item: any) => ({
        id: item.id, projectId: item.project_id, kind: "dossier" as const,
        title: item.title, body: item.description ?? JSON.stringify(item.content ?? {}),
        status: item.status === "completed" ? "done" : item.status,
        createdAt: item.created_at,
      })),
      ...(memoriesRes.data ?? []).map((item: any) => ({
        id: item.id, projectId: item.project_id, kind: "memory" as const,
        title: item.title, body: item.content,
        status: item.status === "active" ? "open" : "archived",
        createdAt: item.created_at, sourceUrl: item.metadata?.sourceUrl ?? "",
        confidence: item.confidence,
      })),
    ].filter((item: WorkItem) => projectIds.has(item.projectId));
    if (remoteProjects.length) {
      const merged = withSeedProjects({ projects: remoteProjects, items: remoteItems, activeProjectId: remoteProjects[0]?.id ?? "" });
      setStore(merged);
      if (merged.projects.length > remoteProjects.length) void saveCloud(userId, merged);
      setNotice("Données Cloud chargées ; le catalogue de tes projets a été complété sans remplacer les éléments existants.");
    } else if (store.projects.length) {
      const transfer = window.confirm("Aucun projet n’existe encore dans ce compte Cloud. Veux-tu transférer les données actuellement présentes sur cet appareil vers ce compte ?");
      if (transfer) {
        await saveCloud(userId, store);
        setNotice("Transfert local vers le Cloud demandé.");
      } else {
        setNotice("Compte Cloud vide. Tes données locales restent sur cet appareil et n’ont pas été modifiées.");
      }
    } else {
      setStore(starter);
      setNotice("Espace Cloud prêt. Crée ton premier projet.");
    }
    setCloudBusy(false);
    setCloudReady(true);
  }

  async function saveCloud(userId: string, nextStore: Store) {
    const supabase = getMioSupabaseClient();
    const projects = nextStore.projects.map(p => ({
      id: p.id, owner_id: userId, name: p.name, description: p.description,
      status: "active", updated_at: new Date().toISOString(),
    }));
    if (projects.length) {
      const { error } = await supabase.from("projects").upsert(projects, { onConflict: "id" });
      if (error) { setNotice("Enregistrement des projets impossible : " + error.message); return; }
    }
    const tasks = nextStore.items.filter(i => ["task","note","decision"].includes(i.kind)).map(i => ({
      id: i.id, owner_id: userId, project_id: i.projectId, kind: i.kind,
      title: i.title, content: i.body, status: i.status === "done" ? "completed" : i.status,
      metadata: { sourceUrl: i.sourceUrl ?? "" }, updated_at: new Date().toISOString(),
    }));
    if (tasks.length) {
      const { error } = await supabase.from("work_items").upsert(tasks, { onConflict: "id" });
      if (error) { setNotice("Enregistrement des actions impossible : " + error.message); return; }
    }
    const dossiers = nextStore.items.filter(i => i.kind === "dossier").map(i => ({
      id: i.id, owner_id: userId, project_id: i.projectId, title: i.title,
      description: i.body, status: i.status === "done" ? "completed" : i.status,
      updated_at: new Date().toISOString(),
    }));
    if (dossiers.length) {
      const { error } = await supabase.from("dossiers").upsert(dossiers, { onConflict: "id" });
      if (error) { setNotice("Enregistrement des dossiers impossible : " + error.message); return; }
    }
    const memories = nextStore.items.filter(i => i.kind === "memory").map(i => ({
      id: i.id, owner_id: userId, project_id: i.projectId, title: i.title, content: i.body || i.title,
      confidence: i.confidence ?? "unverified", status: i.status === "archived" ? "archived" : "active",
      metadata: { sourceUrl: i.sourceUrl ?? "" }, updated_at: new Date().toISOString(),
    }));
    if (memories.length) {
      const { error } = await supabase.from("memories").upsert(memories, { onConflict: "id" });
      if (error) { setNotice("Enregistrement des mémoires impossible : " + error.message); return; }
    }
  }

  useEffect(() => {
    if (authUser && ready) void loadCloud(authUser.id);
  // A login or initial local restore triggers one authoritative cloud load.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authUser?.id, ready]);

  useEffect(() => {
    if (!authUser || !cloudReady) return;
    const timer = window.setTimeout(() => { void saveCloud(authUser.id, store); }, 500);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, authUser?.id, cloudReady]);

  async function logout() {
    try {
      await getMioSupabaseClient().auth.signOut();
      setAuthUser(null);
      setCloudReady(false);
      setNotice("Session Cloud fermée. Tes données locales restent disponibles sur cet appareil.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Impossible de fermer la session Cloud.");
    }
  }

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

  async function deleteItem(itemId: string) {
    if (authUser) {
      const supabase = getMioSupabaseClient();
      const item = store.items.find(entry => entry.id === itemId);
      const table = item?.kind === "memory" ? "memories" : item?.kind === "dossier" ? "dossiers" : "work_items";
      const { error } = await supabase.from(table).delete().eq("id", itemId).eq("owner_id", authUser.id);
      if (error) { setNotice("Suppression Cloud impossible : " + error.message); return; }
    }
    setStore(current => ({ ...current, items: current.items.filter(item => item.id !== itemId) }));
  }

  async function deleteProject(projectId: string) {
    const project = store.projects.find(p => p.id === projectId);
    if (!project || !window.confirm(`Supprimer « ${project.name} » et tous ses éléments ? Cette action est irréversible sur cet appareil.`)) return;
    if (authUser) {
      const supabase = getMioSupabaseClient();
      const tables = ["work_items", "dossiers", "memories", "sources", "documents"];
      for (const table of tables) {
        const { error } = await supabase.from(table).delete().eq("project_id", projectId).eq("owner_id", authUser.id);
        if (error) { setNotice("Suppression Cloud interrompue : " + error.message); return; }
      }
      const { error } = await supabase.from("projects").delete().eq("id", projectId).eq("owner_id", authUser.id);
      if (error) { setNotice("Suppression du projet Cloud impossible : " + error.message); return; }
    }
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
        <div className="sidebar-bottom"><div className="privacy-line"><ShieldCheck size={15}/> {authUser ? "Cloud privé connecté" : "Mode local · sans compte"}</div><div className="sidebar-version">MIO · FONDATION 0.1</div></div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav(v => !v)} aria-label="Menu"><ChevronDown size={18}/></button>
          <div className="breadcrumbs"><span>Mon espace</span><span className="crumb-sep">/</span><strong>{activeProject?.name ?? "Vue d’ensemble"}</strong></div>
          <div className="top-actions">
            <label className="icon-action import-action" title="Importer une sauvegarde"><ArrowUpRight size={16}/><input type="file" accept="application/json,.json" onChange={e => { importData(e.target.files?.[0]); e.currentTarget.value = ""; }}/></label>
            <button className="icon-action" onClick={exportData} title="Exporter mes données"><ArrowDownToLine size={16}/></button>
            {authUser ? <button className="profile-chip" title={authUser.email ?? "Compte"} onClick={logout}>↗</button> : <span className="profile-chip">M</span>}
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div><div className="eyebrow"><Sparkles size={14}/> TON CENTRE DE CONTINUITÉ</div><h1>Bonjour. <span>Je suis Mio.</span></h1><p>Un espace pour garder le fil, clarifier les décisions et faire avancer chaque projet sans mélanger les dossiers.</p></div>
            <div className="welcome-symbol"><BrainCircuit size={34}/><span className="pulse pulse-one"/><span className="pulse pulse-two"/></div>
          </section>

          {!authUser && <section className="auth-panel"><div><div className="eyebrow"><ShieldCheck size={14}/> SYNCHRONISATION FACULTATIVE</div><h2>Tu peux utiliser Mio sans compte.</h2><p>Ton espace fonctionne immédiatement sur cet appareil. Un compte n’est utile que si tu souhaites synchroniser tes projets et tes mémoires entre plusieurs appareils.</p><button className="auth-switch" onClick={() => setShowAuthPanel(value => !value)}>{showAuthPanel ? "Masquer la connexion Cloud" : "Configurer la synchronisation Cloud (facultatif)"}</button></div>{showAuthPanel && <div className="auth-fields"><h3>{authMode === "signin" ? "Se connecter à Mio Cloud" : "Créer un compte Mio Cloud"}</h3><input type="email" autoComplete="email" value={authEmail} onChange={e => setAuthEmail(e.target.value)} placeholder="Adresse e-mail"/><input type="password" autoComplete={authMode === "signin" ? "current-password" : "new-password"} value={authPassword} onChange={e => setAuthPassword(e.target.value)} placeholder="Mot de passe (8 caractères minimum)"/><button className="primary-button" onClick={submitAuth} disabled={authBusy || !authEmail.trim() || authPassword.length < 8}>{authBusy ? "Connexion…" : authMode === "signin" ? "Se connecter" : "Créer mon compte"}</button><button className="auth-switch" onClick={() => setAuthMode(authMode === "signin" ? "signup" : "signin")}>{authMode === "signin" ? "Première visite ? Créer un compte" : "Déjà un compte ? Se connecter"}</button></div>}</section>}
          {authUser && <div className="cloud-status"><ShieldCheck size={15}/> {cloudBusy ? "Chargement de tes données…" : cloudReady ? `Cloud connecté · ${authUser.email ?? "compte actif"}` : "Initialisation du Cloud…"}</div>}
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
          <footer className="footer"><span>MIO WORKSPACE · VERSION 0.1</span><span>{authUser ? "Synchronisation Cloud active" : "Mode local actif · Cloud facultatif"}</span></footer>
        </div>
      </section>

      {showProjectForm && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowProjectForm(false); }}><section className="modal-card"><div className="modal-head"><div><span className="eyebrow">NOUVEL ESPACE</span><h2>Créer un projet</h2></div><button className="icon-action" onClick={() => setShowProjectForm(false)} aria-label="Fermer"><X size={17}/></button></div><label>Nom du projet<input autoFocus value={projectName} onChange={e => setProjectName(e.target.value)} onKeyDown={e => e.key === "Enter" && addProject()} placeholder="Ex. GENESIS, recherche, dossier…"/></label><label>Description<textarea rows={3} value={projectDescription} onChange={e => setProjectDescription(e.target.value)} placeholder="À quoi sert cet espace ?"/></label><div className="modal-actions"><button className="secondary-button" onClick={() => setShowProjectForm(false)}>Annuler</button><button className="primary-button" onClick={addProject} disabled={!projectName.trim()}><Plus size={15}/> Créer l’espace</button></div></section></div>}

      {showComposer && activeProject && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setShowComposer(false); }}><section className="modal-card"><div className="modal-head"><div><span className="eyebrow">CAPTURER UNE INFORMATION</span><h2>Ajouter au projet</h2></div><button className="icon-action" onClick={() => setShowComposer(false)} aria-label="Fermer"><X size={17}/></button></div><div className="kind-picker">{(["task", "note", "decision", "dossier", "memory"] as const).map(value => <button key={value} className={kind === value ? "kind-selected" : ""} onClick={() => setKind(value)}>{kindLabel[value]}</button>)}</div>{kind === "memory" && <label>Fiabilité de cette mémoire<select value={confidence} onChange={e => setConfidence(e.target.value as typeof confidence)}><option value="confirmed">Confirmée</option><option value="probable">Probable</option><option value="unverified">À vérifier</option><option value="assumption">Hypothèse</option></select></label>}<label>Titre<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Un titre précis et facile à retrouver"/></label><label>Contexte et détails<textarea rows={5} value={body} onChange={e => setBody(e.target.value)} placeholder="Contexte, contenu, décision prise ou prochaine étape…"/></label><label>Référence web (facultatif)<input type="url" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} placeholder="https://…"/></label><div className="modal-actions"><button className="secondary-button" onClick={() => setShowComposer(false)}>Annuler</button><button className="primary-button" onClick={addItem} disabled={!title.trim()}>Enregistrer</button></div></section></div>}
    </main>
  );
}