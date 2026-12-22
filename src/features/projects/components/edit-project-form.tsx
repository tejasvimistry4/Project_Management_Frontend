"use client";

import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import { toast } from "react-toastify";

import Input from "@/components/forms/input";
import Select from "@/components/forms/select";
import Textarea from "@/components/forms/textarea";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { PROJECT_STATUS_LABELS } from "@/constants/project";
import { projectService } from "@/services/project/project.service";
import { PROJECT_STATUSES, type Project } from "@/types/project";
import { getApiErrorMessage } from "@/utils/api-error";
import { toDateInputValue } from "@/utils/date";
import { validateDateRange, validateLength, validateRequired } from "@/utils/validation";

interface EditProjectFormProps {
    project: Project;
    saving: boolean;
    setSaving: (saving: boolean) => void;
    onClose: () => void;
    onUpdated: (project: Project) => void;
}

/**
 * Form for editing a project's metadata inside the common Modal.
 */
export default function EditProjectForm({
    project,
    saving,
    setSaving,
    onClose,
    onUpdated,
}: EditProjectFormProps) {
    const [name, setName] = useState(project.name);
    const [status, setStatus] = useState<Project["status"]>(project.status);
    const [description, setDescription] = useState(project.description ?? "");
    const [startDate, setStartDate] = useState(
        toDateInputValue(project.startDate),
    );
    const [endDate, setEndDate] = useState(toDateInputValue(project.endDate));
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const validationError =
            validateRequired(name, "Project name") ??
            validateLength(name, "Project name", { min: 2, max: 150 }) ??
            validateLength(description, "Description", { max: 1000 }) ??
            validateDateRange(startDate, endDate);

        if (validationError) {
            setError(validationError);
            return;
        }

        setSaving(true);
        setError("");

        try {
            const updated = await projectService.updateProject(project.id, {
                name: name.trim(),
                status,
                description: description.trim() || undefined,
                startDate: startDate || undefined,
                endDate: endDate || undefined,
            });

            onUpdated(updated);
            toast.success("Project updated successfully.");
            onClose();
        } catch (err) {
            setError(getApiErrorMessage(err, "Failed to update project."));
        } finally {
            setSaving(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Alert message={error} />

            <div className="grid gap-4 sm:grid-cols-2">
                <Input
                    id="edit-project-name"
                    label="Project name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    minLength={2}
                    maxLength={150}
                />

                <Select
                    id="edit-project-status"
                    label="Status"
                    value={status}
                    onChange={(event) =>
                        setStatus(event.target.value as Project["status"])
                    }
                >
                    {PROJECT_STATUSES.map((item) => (
                        <option key={item} value={item}>
                            {PROJECT_STATUS_LABELS[item]}
                        </option>
                    ))}
                </Select>

                <Input
                    id="edit-project-start-date"
                    label="Start date"
                    type="date"
                    value={startDate}
                    onChange={(event) => setStartDate(event.target.value)}
                />

                <Input
                    id="edit-project-end-date"
                    label="End date"
                    type="date"
                    value={endDate}
                    min={startDate || undefined}
                    onChange={(event) => setEndDate(event.target.value)}
                />

                <div className="sm:col-span-2">
                    <Textarea
                        id="edit-project-description"
                        label="Description"
                        rows={3}
                        maxLength={1000}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        placeholder="Describe the purpose of this project..."
                    />
                </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={saving}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={saving || !name.trim()}
                    loading={saving}
                    loadingText="Saving..."
                    leftIcon={<Save size={16} />}
                >
                    Save changes
                </Button>
            </div>
        </form>
    );
}
