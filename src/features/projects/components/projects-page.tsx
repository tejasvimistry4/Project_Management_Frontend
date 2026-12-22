"use client";

import { Archive, FolderKanban, Plus } from "lucide-react";

import Input from "@/components/forms/input";
import SearchInput from "@/components/forms/search-input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import RowActions, {
    buildCrudActionItems,
} from "@/components/tables/rowActions";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import ConfirmModal from "@/components/ui/confirm-modal";
import EmptyState from "@/components/ui/empty-state";
import FilterBar from "@/components/ui/filter-bar";
import ListToolbar from "@/components/ui/list-toolbar";
import Modal from "@/components/ui/modal";
import PageHeader from "@/components/ui/page-header";
import StatusBadge from "@/components/ui/status-badge";
import Table, { TableTitleCell } from "@/components/tables/table";
import {
    PROJECT_STATUS_LABELS,
    PROJECT_STATUS_STYLES,
} from "@/constants/project";
import { useProjects } from "@/features/projects/hooks/use-projects";
import { PROJECT_STATUSES } from "@/types/project";
import { formatDateRange } from "@/utils/date";
import { pluralize } from "@/utils/string";

export default function ProjectsPage() {
    const {
        canManageProjects,
        projects,
        organizations,
        status,
        confirmState,
        filters,
        modalState,
        ...actions
    } = useProjects();

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <PageHeader
                title="Projects"
                description="Manage and track your organization's projects."
                actions={
                    canManageProjects && (
                        <Button
                            onClick={actions.openCreateModal}
                            leftIcon={<Plus size={18} />}
                        >
                            New project
                        </Button>
                    )
                }
            />

            <Alert message={status.pageError} />

            <Modal
                isOpen={canManageProjects && modalState.isOpen}
                isLoading={modalState.saving}
                onClose={actions.closeProjectModal}
                title={
                    modalState.editingProject
                        ? "Update project"
                        : "Create project"
                }
                description={
                    modalState.editingProject
                        ? "Update the project details below."
                        : "Choose an organization and enter the project details."
                }
            >
                <form
                    onSubmit={actions.handleSubmitProject}
                    className="space-y-4"
                >
                    <Alert message={modalState.error} />

                    <div className="grid gap-4 md:grid-cols-2">
                        <Select
                            id="organizationId"
                            label="Organization"
                            value={modalState.form.organizationId}
                            onChange={(event) =>
                                actions.updateForm(
                                    "organizationId",
                                    event.target.value,
                                )
                            }
                            required={!modalState.editingProject}
                            disabled={
                                status.organizationsLoading ||
                                Boolean(modalState.editingProject)
                            }
                        >
                            <option value="">Select organization</option>
                            {organizations.map((organization) => (
                                <option
                                    key={organization.id}
                                    value={organization.id}
                                >
                                    {organization.name}
                                </option>
                            ))}
                        </Select>

                        <Input
                            id="projectName"
                            label="Project name"
                            value={modalState.form.name}
                            onChange={(event) =>
                                actions.updateForm("name", event.target.value)
                            }
                            required
                            minLength={2}
                            maxLength={150}
                            placeholder="e.g. Mobile App Redesign"
                        />

                        <Select
                            id="projectStatus"
                            label="Status"
                            value={modalState.form.status}
                            onChange={(event) =>
                                actions.updateForm("status", event.target.value)
                            }
                        >
                            {PROJECT_STATUSES.filter(
                                (s) =>
                                    modalState.editingProject?.status ===
                                        "ARCHIVED" || s !== "ARCHIVED",
                            ).map((s) => (
                                <option key={s} value={s}>
                                    {PROJECT_STATUS_LABELS[s]}
                                </option>
                            ))}
                        </Select>

                        <Input
                            id="startDate"
                            label="Start date"
                            type="date"
                            value={modalState.form.startDate}
                            onChange={(event) =>
                                actions.updateForm(
                                    "startDate",
                                    event.target.value,
                                )
                            }
                        />

                        <Input
                            id="endDate"
                            label="End date"
                            type="date"
                            value={modalState.form.endDate}
                            min={modalState.form.startDate || undefined}
                            onChange={(event) =>
                                actions.updateForm(
                                    "endDate",
                                    event.target.value,
                                )
                            }
                        />

                        <div className="md:col-span-2">
                            <Textarea
                                id="description"
                                label="Description"
                                rows={3}
                                maxLength={1000}
                                value={modalState.form.description}
                                onChange={(event) =>
                                    actions.updateForm(
                                        "description",
                                        event.target.value,
                                    )
                                }
                                placeholder="Describe the purpose of this project..."
                            />
                        </div>
                    </div>

                    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                        <Button
                            variant="outline"
                            onClick={actions.closeProjectModal}
                            disabled={modalState.saving}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            loading={modalState.saving}
                            loadingText={
                                modalState.editingProject
                                    ? "Saving..."
                                    : "Creating..."
                            }
                            disabled={
                                !modalState.editingProject &&
                                status.organizationsLoading
                            }
                        >
                            {modalState.editingProject
                                ? "Save changes"
                                : "Create project"}
                        </Button>
                    </div>
                </form>
            </Modal>

            <FilterBar>
                <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
                    <SearchInput
                        value={filters.searchInput}
                        onChange={(value) =>
                            actions.setFilter("searchInput", value)
                        }
                        placeholder="Search projects..."
                        aria-label="Search projects"
                    />

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:flex lg:items-center">
                        <Select
                            size="sm"
                            aria-label="Filter by organization"
                            value={filters.organizationFilter}
                            onChange={(event) =>
                                actions.setFilter(
                                    "organizationFilter",
                                    event.target.value,
                                )
                            }
                            containerClassName="lg:w-48"
                        >
                            <option value="">All organizations</option>
                            {organizations.map((organization) => (
                                <option
                                    key={organization.id}
                                    value={organization.id}
                                >
                                    {organization.name}
                                </option>
                            ))}
                        </Select>

                        <Select
                            size="sm"
                            aria-label="Filter by status"
                            value={filters.statusFilter}
                            onChange={(event) =>
                                actions.setFilter(
                                    "statusFilter",
                                    event.target.value,
                                )
                            }
                            containerClassName="lg:w-40"
                        >
                            <option value="">All statuses</option>
                            {PROJECT_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                    {PROJECT_STATUS_LABELS[s]}
                                </option>
                            ))}
                        </Select>
                    </div>

                    <label className="inline-flex h-9 cursor-pointer select-none items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-3 text-xs font-medium text-slate-600 transition hover:bg-slate-100/70">
                        <input
                            type="checkbox"
                            checked={filters.includeArchived}
                            onChange={(event) =>
                                actions.setFilter(
                                    "includeArchived",
                                    event.target.checked,
                                )
                            }
                            className="h-3.5 w-3.5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Show archived
                    </label>
                </div>
            </FilterBar>

            <ListToolbar
                summary={
                    status.loading
                        ? "Loading projects..."
                        : `${projects.length} ${pluralize(projects.length, "project")}`
                }
                loading={status.loading}
                onRefresh={actions.refreshProjects}
            />

            <Table
                data={projects}
                getRowKey={(project) => project.id}
                loading={status.loading}
                columns={[
                    {
                        key: "project",
                        header: "Project",
                        render: (project) => (
                            <TableTitleCell
                                title={project.name}
                                description={project.description}
                                href={`/projects/${project.id}`}
                            />
                        ),
                    },
                    {
                        key: "organization",
                        header: "Organization",
                        nowrap: true,
                        cellClassName: "text-slate-600",
                        render: (project) => project.organization.name,
                    },
                    {
                        key: "status",
                        header: "Status",
                        render: (project) => (
                            <StatusBadge
                                label={PROJECT_STATUS_LABELS[project.status]}
                                styleClass={
                                    PROJECT_STATUS_STYLES[project.status]
                                }
                                size="sm"
                            />
                        ),
                    },
                    {
                        key: "timeline",
                        header: "Timeline",
                        nowrap: true,
                        cellClassName: "text-xs text-slate-500",
                        render: (project) =>
                            formatDateRange(project.startDate, project.endDate),
                    },
                    {
                        key: "members",
                        header: "Members",
                        numeric: true,
                        render: (project) => project._count.members,
                    },
                    {
                        key: "tasks",
                        header: "Tasks",
                        numeric: true,
                        render: (project) => project._count.tasks,
                    },
                    ...(canManageProjects
                        ? [
                              {
                                  key: "archive",
                                  header: "Archive",
                                  align: "center" as const,
                                  render: (project: (typeof projects)[number]) => (
                                      <Button
                                          variant="outline"
                                          size="sm"
                                          onClick={() =>
                                              actions.setConfirmAction({
                                                  type: "archive",
                                                  project,
                                              })
                                          }
                                          loading={
                                              confirmState.actionProjectId ===
                                              project.id
                                          }
                                          leftIcon={<Archive size={14} />}
                                          title={
                                              project.archivedAt
                                                  ? "Unarchive project"
                                                  : "Archive project"
                                          }
                                          aria-label={`${project.archivedAt ? "Unarchive" : "Archive"} ${project.name}`}
                                          className="border-slate-200 px-2.5 py-1.5 font-medium text-slate-600"
                                      >
                                          {project.archivedAt
                                              ? "Unarchive"
                                              : "Archive"}
                                      </Button>
                                  ),
                              },
                          ]
                        : []),
                    {
                        key: "actions",
                        header: "Actions",
                        align: "right",
                        render: (project) => (
                            <RowActions
                                viewHref={`/projects/${project.id}`}
                                itemName={project.name}
                                disabled={
                                    confirmState.actionProjectId === project.id
                                }
                                items={
                                    canManageProjects
                                        ? buildCrudActionItems({
                                              canEdit: true,
                                              canDelete: true,
                                              editLabel: "Update",
                                              onEdit: () =>
                                                  actions.openEditModal(
                                                      project,
                                                  ),
                                              onDelete: () =>
                                                  actions.setConfirmAction({
                                                      type: "delete",
                                                      project,
                                                  }),
                                          })
                                        : []
                                }
                            />
                        ),
                    },
                ]}
                emptyState={
                    <EmptyState
                        icon={<FolderKanban size={36} />}
                        title="No projects found"
                        description={
                            canManageProjects
                                ? "Try changing your filters or create a new project."
                                : "Try changing your filters."
                        }
                    />
                }
            />

            <ConfirmModal
                open={Boolean(confirmState.confirmAction)}
                onClose={() => {
                    if (!confirmState.actionProjectId)
                        actions.setConfirmAction(null);
                }}
                onConfirm={actions.handleConfirmProjectAction}
                loading={Boolean(
                    confirmState.confirmAction &&
                    confirmState.actionProjectId ===
                        confirmState.confirmAction.project.id,
                )}
                variant={
                    confirmState.confirmAction?.type === "delete"
                        ? "danger"
                        : "primary"
                }
                title={
                    confirmState.confirmAction?.type === "delete"
                        ? "Delete project"
                        : confirmState.confirmAction?.project.archivedAt
                            ? "Unarchive project"
                            : "Archive project"
                }
                message={
                    confirmState.confirmAction?.type === "delete"
                        ? `Are you sure you want to delete "${confirmState.confirmAction.project.name}"? This action cannot be undone.`
                        : confirmState.confirmAction
                            ? `Are you sure you want to ${confirmState.confirmAction.project.archivedAt ? "unarchive" : "archive"} "${confirmState.confirmAction.project.name}"?`
                            : ""
                }
                confirmText={
                    confirmState.confirmAction?.type === "delete"
                        ? "Delete"
                        : confirmState.confirmAction?.project.archivedAt
                            ? "Unarchive"
                            : "Archive"
                }
            />
        </div>
    );
}
