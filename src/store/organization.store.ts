import type {
    Organization,
    OrganizationMember,
    OrganizationMemberUser,
} from "@/types/organization";
import { createResourceStore } from "@/utils/store";

interface OrganizationData {
    organizations: Organization[];
    selectedOrg: Organization | null;
    members: OrganizationMember[];
    knownUsers: OrganizationMemberUser[];
}

export const useOrganizationStore = createResourceStore<OrganizationData>({
    organizations: [],
    selectedOrg: null,
    members: [],
    knownUsers: [],
});
