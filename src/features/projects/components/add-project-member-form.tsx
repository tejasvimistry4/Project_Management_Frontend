"use client";

import { useState, type FormEvent } from "react";
import { UserPlus } from "lucide-react";
import { toast } from "react-toastify";

import Select from "@/components/forms/select";
import Alert from "@/components/ui/alert";
import Button from "@/components/ui/button";
import { PROJECT_ROLE_OPTIONS } from "@/constants/project";
import { projectService } from "@/services/project/project.service";
import type { OrganizationMemberUser } from "@/types/organization";
import type {
    ProjectMember,
    ProjectRole,
} from "@/types/project-member";

const DEFAULT_PROJECT_ROLE: ProjectRole = "DEVELOPER";
import { getApiErrorMessage } from "@/utils/api-error";
import { pluralize } from "@/utils/string";

interface AddProjectMemberFormProps {
    projectId: string;
    selectableUsers: OrganizationMemberUser[];
    adding: boolean;
    setAdding: (adding: boolean) => void;
    onClose: () => void;
    onAdded: (member: ProjectMember) => void;
}

/**
 * Form for adding an organization member to a project inside the common Modal.
 */
export default function AddProjectMemberForm({
    projectId,
    selectableUsers,
    adding,
    setAdding,
    onClose,
    onAdded,
}: AddProjectMemberFormProps) {
    const [userId, setUserId] = useState("");
    const [role, setRole] = useState<ProjectRole>(DEFAULT_PROJECT_ROLE);
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const targetUserId = userId.trim();
        if (!targetUserId) {
            setError("Please select a user from this organization.");
            return;
        }

        setAdding(true);
        setError("");

        try {
            const addedMember = await projectService.addProjectMember(
                projectId,
                {
                    userId: targetUserId,
                    role,
                },
            );

            onAdded(addedMember);
            toast.success("Member added to project.");
            onClose();
        } catch (err) {
            setError(
                getApiErrorMessage(
                    err,
                    "Failed to add member to project.",
                ),
            );
        } finally {
            setAdding(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Alert message={error} />

            <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Organization members</span>
                <span>
                    {selectableUsers.length}{" "}
                    {pluralize(selectableUsers.length, "user")} available
                </span>
            </div>

            <Select
                label="User"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
                disabled={adding || selectableUsers.length === 0}
                required
            >
                <option value="">
                    {selectableUsers.length > 0
                        ? "Select user..."
                        : "No available organization members"}
                </option>
                {selectableUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                        {u.name}
                    </option>
                ))}
            </Select>

            <Select
                label="Project role"
                value={role}
                onChange={(event) => setRole(event.target.value as ProjectRole)}
                disabled={adding || selectableUsers.length === 0}
                options={PROJECT_ROLE_OPTIONS}
            />

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={adding}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    disabled={selectableUsers.length === 0 || !userId}
                    loading={adding}
                    loadingText="Adding..."
                    leftIcon={<UserPlus size={16} />}
                >
                    Add member
                </Button>
            </div>
        </form>
    );
}
