import type { SelectOption } from "@/components/forms/select";
import type { ProjectMember } from "@/types/project-member";

/**
 * Builds dropdown options for project member assignment fields.
 */
export function getProjectAssigneeOptions(
    members: ProjectMember[],
    includeRole = true,
): SelectOption[] {
    return [
        { value: "", label: "Unassigned" },
        ...members.map((member) => ({
            value: member.userId,
            label: includeRole
                ? `${member.user.name} (${member.projectRole.replaceAll("_", " ")})`
                : member.user.name,
        })),
    ];
}
