export interface OrganizationFormState {
    name: string;
    description: string;
}

export type {
    AddOrganizationMemberRequest,
    CreateOrganizationRequest,
    Organization,
    OrganizationBase,
    OrganizationMember,
    OrganizationMemberUser,
    UpdateOrganizationMemberRoleRequest,
    UpdateOrganizationRequest,
} from "@/types/organization";
