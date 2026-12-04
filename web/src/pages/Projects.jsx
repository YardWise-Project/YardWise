import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const LABELS = ["All", "Patio", "Lawn", "Garden", "Irrigation", "Hardscape"];
const FORM_LABELS = LABELS.filter((l) => l !== "All");

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

const INITIAL_PROJECTS = [
  {
    id: "local-1",
    title: "Backyard Flagstone Patio",
    label: "Patio",
    notes: "12x16 ft seating area with gravel base and edging.",
    created_at: new Date().toISOString(),
  },
  {
    id: "local-2",
    title: "Front Yard Drip Irrigation",
    label: "Irrigation",
    notes: "Add timer valve and lines along the south bed.",
    created_at: new Date().toISOString(),
  },
];

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLabel, setSelectedLabel] = useState("All");

  // Create / Edit form state
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState("");
  const [label, setLabel] = useState("Patio");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    setLoading(true);
    setError("");

    if (!supabase) {
      setProjects(INITIAL_PROJECTS);
      setLoading(false);
      return;
    }

    const { data, error: fetchError } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setProjects(INITIAL_PROJECTS);
    } else {
      setProjects(data ?? []);
    }
    setLoading(false);
  }

  function resetForm() {
    setEditingId(null);
    setTitle("");
    setLabel("Patio");
    setNotes("");
  }

  function startEditing(project) {
    setEditingId(project.id);
    setTitle(project.title);
    setLabel(project.label || "Patio");
    setNotes(project.notes || "");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setSubmitting(true);
    setError("");

    if (editingId) {
      if (!supabase) {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === editingId
              ? { ...p, title: trimmedTitle, label, notes: notes.trim() }
              : p
          )
        );
        resetForm();
        setSubmitting(false);
        return;
      }

      const { data, error: updateError } = await supabase
        .from("projects")
        .update({ title: trimmedTitle, label, notes: notes.trim() })
        .eq("id", editingId)
        .select()
        .single();

      if (updateError) {
        setError(updateError.message);
      } else if (data) {
        setProjects((prev) =>
          prev.map((p) => (p.id === editingId ? data : p))
        );
        resetForm();
      }
    } else {
      if (!supabase) {
        const newProject = {
          id: `local-${Date.now()}`,
          title: trimmedTitle,
          label,
          notes: notes.trim(),
          created_at: new Date().toISOString(),
        };
        setProjects((prev) => [newProject, ...prev]);
        resetForm();
        setSubmitting(false);
        return;
      }

      const { data, error: insertError } = await supabase
        .from("projects")
        .insert([{ title: trimmedTitle, label, notes: notes.trim() }])
        .select()
        .single();

      if (insertError) {
        setError(insertError.message);
      } else if (data) {
        setProjects((prev) => [data, ...prev]);
        resetForm();
      }
    }

    setSubmitting(false);
  }

  async function handleDelete(id) {
    setError("");

    if (!supabase) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
      return;
    }

    const { error: deleteError } = await supabase
      .from("projects")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      if (editingId === id) resetForm();
    }
  }

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesLabel =
        selectedLabel === "All" || project.label === selectedLabel;
      const matchesSearch =
        !q ||
        project.title.toLowerCase().includes(q) ||
        (project.notes && project.notes.toLowerCase().includes(q)) ||
        (project.label && project.label.toLowerCase().includes(q));
      return matchesLabel && matchesSearch;
    });
  }, [projects, searchQuery, selectedLabel]);

  return (
    <div>
      <h1>My Projects</h1>
      <p>Create, organize, and manage your landscaping projects.</p>

      {!supabase && (
        <p role="status">
          Running in local preview mode. Set <code>VITE_SUPABASE_URL</code> and{" "}
          <code>VITE_SUPABASE_ANON_KEY</code> to save changes to Supabase.
        </p>
      )}

      {error && <p role="alert">Error: {error}</p>}

      {/* Create or Edit Project */}
      <form onSubmit={handleSubmit}>
        <h2>{editingId ? "Edit Project" : "New Project"}</h2>

        <div>
          <label htmlFor="project-title">Project Name</label>
          <input
            id="project-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Raised Cedar Garden Beds"
            required
          />
        </div>

        <div>
          <label htmlFor="project-label">Label</label>
          <select
            id="project-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          >
            {FORM_LABELS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="project-notes">Notes</label>
          <textarea
            id="project-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Dimensions, materials, or timeline..."
            rows={3}
          />
        </div>

        <button type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : editingId
              ? "Save Changes"
              : "Add Project"}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel
          </button>
        )}
      </form>

      <hr />

      {/* Search & Filter by Label */}
      <div>
        <label htmlFor="project-search">Search projects</label>
        <input
          id="project-search"
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by name, label, or notes..."
        />

        <div role="group" aria-label="Filter by label">
          {LABELS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSelectedLabel(item)}
              aria-pressed={selectedLabel === item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Project List */}
      {loading ? (
        <p>Loading projects...</p>
      ) : filteredProjects.length === 0 ? (
        <p>No matching landscaping projects found.</p>
      ) : (
        <ul>
          {filteredProjects.map((project) => (
            <li key={project.id}>
              <div>
                <strong>{project.title}</strong> <span>[{project.label}]</span>
              </div>
              {project.notes && <p>{project.notes}</p>}
              <div>
                <button type="button" onClick={() => startEditing(project)}>
                  Edit
                </button>
                <button type="button" onClick={() => handleDelete(project.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
