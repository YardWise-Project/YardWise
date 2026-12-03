import { useState } from "react";
import { useParams, Link } from "react-router-dom";

export default function ProjectDetails() {
  const { projectId } = useParams();

  // Temporary project data until the Express API is connected.
  const [project, setProject] = useState({
    id: projectId,
    title: "Backyard Garden",
    property: "Backyard",
    description: "Create a low-maintenance garden with native plants.",
    project_type: "Garden",
    status: "Planning",
    priority: "Medium",
    budget: 2500,
    estimated_cost: 1800,
    start_date: "",
    target_completion_date: "",
  });

  // Form state
  const [formData, setFormData] = useState(project);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Format currency values.
  function formatCurrency(amount) {
    if (amount == null || amount === "") {
      return "Not set";
    }

    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  }

  // Open the plan editing form.
  function handleEdit() {
    setFormData({ ...project });
    setError("");
    setSuccess("");
    setIsEditing(true);
  }

  // Update form fields.
  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  // Cancel editing without saving changes.
  function handleCancel() {
    setFormData({ ...project });
    setIsEditing(false);
    setError("");
  }

  // Validate and save project plan information.
  function handleSubmit(event) {
    event.preventDefault();

    // Validate budget.
    if (
      formData.budget !== "" &&
      (!Number.isFinite(Number(formData.budget)) ||
        Number(formData.budget) < 0)
    ) {
      setError("Enter a valid budget.");
      return;
    }

    // Validate estimated cost.
    if (
      formData.estimated_cost !== "" &&
      (!Number.isFinite(Number(formData.estimated_cost)) ||
        Number(formData.estimated_cost) < 0)
    ) {
      setError("Enter a valid estimated cost.");
      return;
    }

    // Validate project dates.
    if (
      formData.start_date &&
      formData.target_completion_date &&
      formData.target_completion_date < formData.start_date
    ) {
      setError("Target completion cannot be before the start date.");
      return;
    }

    // Save temporarily in React state.
    setProject({
      ...project,
      description: formData.description.trim(),
      budget:
        formData.budget === "" ? null : Number(formData.budget),
      estimated_cost:
        formData.estimated_cost === ""
          ? null
          : Number(formData.estimated_cost),
      start_date: formData.start_date,
      target_completion_date: formData.target_completion_date,
    });

    setIsEditing(false);
    setError("");
    setSuccess("Project plan updated successfully.");
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-8">

      {/* Back navigation */}
      <Link to="/projects" className="text-sm hover:underline">
        Back to Projects
      </Link>

      {/* Page heading */}
      <header className="my-6">
        <h1 className="text-3xl font-semibold">
          Project Details
        </h1>

        <p className="mt-2 opacity-60">
          View and manage your landscaping project plan.
        </p>
      </header>

      {/* Success message */}
      {success && (
        <div
          role="status"
          className="mb-6 rounded-lg border p-4"
        >
          {success}
        </div>
      )}

      <section className="rounded-xl border">

        {/* Project overview heading */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b p-6">
          <div>
            <p className="text-sm opacity-60">
              Project Overview
            </p>

            <h2 className="mt-1 text-2xl font-semibold">
              {project.title}
            </h2>
          </div>

          {!isEditing && (
            <button
              type="button"
              onClick={handleEdit}
              className="rounded-md border px-4 py-2 text-sm hover:opacity-70"
            >
              Edit Plan
            </button>
          )}
        </div>

        <div className="space-y-8 p-6">

          {/* Basic project information */}
          <section>
            <h3 className="mb-4 text-lg font-semibold">
              Project Information
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div className="rounded-lg border p-4">
                <p className="text-sm opacity-60">
                  Project Type
                </p>
                <p className="mt-2 font-medium">
                  {project.project_type}
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <p className="text-sm opacity-60">
                  Status
                </p>
                <p className="mt-2 font-medium">
                  {project.status}
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <p className="text-sm opacity-60">
                  Priority
                </p>
                <p className="mt-2 font-medium">
                  {project.priority}
                </p>
              </div>

              <div className="rounded-lg border p-4">
                <p className="text-sm opacity-60">
                  Associated Property
                </p>
                <p className="mt-2 font-medium">
                  {project.property}
                </p>
              </div>

            </div>
          </section>

          {isEditing ? (

            /* Edit project plan form */
            <form
              onSubmit={handleSubmit}
              className="space-y-6 border-t pt-6"
            >
              <div>
                <h3 className="text-lg font-semibold">
                  Edit Project Plan
                </h3>

                <p className="mt-1 text-sm opacity-60">
                  Update your project goals, schedule, and budget.
                </p>
              </div>

              {/* Validation error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border p-4 text-sm"
                >
                  {error}
                </div>
              )}

              {/* Project description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-medium"
                >
                  Project Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Describe your project goals..."
                  className="w-full rounded-lg border p-3"
                />
              </div>

              {/* Project schedule */}
              <section>
                <h3 className="mb-4 text-lg font-semibold">
                  Project Schedule
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label
                      htmlFor="start_date"
                      className="mb-2 block text-sm font-medium"
                    >
                      Start Date
                    </label>

                    <input
                      id="start_date"
                      type="date"
                      name="start_date"
                      value={formData.start_date || ""}
                      onChange={handleChange}
                      className="w-full rounded-lg border p-3"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="target_completion_date"
                      className="mb-2 block text-sm font-medium"
                    >
                      Target Completion
                    </label>

                    <input
                      id="target_completion_date"
                      type="date"
                      name="target_completion_date"
                      value={formData.target_completion_date || ""}
                      onChange={handleChange}
                      min={formData.start_date || undefined}
                      className="w-full rounded-lg border p-3"
                    />
                  </div>

                </div>
              </section>

              {/* Project budget */}
              <section>
                <h3 className="mb-4 text-lg font-semibold">
                  Project Budget
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <label
                      htmlFor="budget"
                      className="mb-2 block text-sm font-medium"
                    >
                      Budget ($)
                    </label>

                    <input
                      id="budget"
                      type="number"
                      name="budget"
                      min="0"
                      step="0.01"
                      value={formData.budget ?? ""}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full rounded-lg border p-3"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="estimated_cost"
                      className="mb-2 block text-sm font-medium"
                    >
                      Estimated Cost ($)
                    </label>

                    <input
                      id="estimated_cost"
                      type="number"
                      name="estimated_cost"
                      min="0"
                      step="0.01"
                      value={formData.estimated_cost ?? ""}
                      onChange={handleChange}
                      placeholder="0.00"
                      className="w-full rounded-lg border p-3"
                    />
                  </div>

                </div>
              </section>

              {/* Form actions */}
              <div className="flex justify-end gap-3 border-t pt-6">

                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-md border px-5 py-2 text-sm hover:opacity-70"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-md border px-5 py-2 text-sm font-semibold hover:opacity-70"
                >
                  Save Plan
                </button>

              </div>
            </form>

          ) : (

            /* Display saved project plan */
            <>
              <section className="border-t pt-6">
                <h3 className="mb-4 text-lg font-semibold">
                  Project Description
                </h3>

                <p className="whitespace-pre-wrap">
                  {project.description || "No description provided."}
                </p>
              </section>

              {/* Project schedule */}
              <section className="border-t pt-6">
                <h3 className="mb-4 text-lg font-semibold">
                  Project Schedule
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div>
                    <p className="text-sm opacity-60">
                      Start Date
                    </p>
                    <p className="mt-2">
                      {project.start_date || "Not scheduled"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm opacity-60">
                      Target Completion
                    </p>
                    <p className="mt-2">
                      {project.target_completion_date ||
                        "Not scheduled"}
                    </p>
                  </div>

                </div>
              </section>

              {/* Project budget */}
              <section className="border-t pt-6">
                <h3 className="mb-4 text-lg font-semibold">
                  Project Budget
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  <div className="rounded-lg border p-4">
                    <p className="text-sm opacity-60">
                      Budget
                    </p>
                    <p className="mt-2 text-xl font-semibold">
                      {formatCurrency(project.budget)}
                    </p>
                  </div>

                  <div className="rounded-lg border p-4">
                    <p className="text-sm opacity-60">
                      Estimated Cost
                    </p>
                    <p className="mt-2 text-xl font-semibold">
                      {formatCurrency(project.estimated_cost)}
                    </p>
                  </div>

                </div>
              </section>
            </>
          )}

        </div>
      </section>
    </div>
  );
}