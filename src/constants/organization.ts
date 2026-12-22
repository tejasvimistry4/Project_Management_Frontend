import { DEFAULT_USER_ROLE } from "@/constants/auth";
import type { OrganizationFormState } from "@/features/organizations/types";

export const DEFAULT_ORGANIZATION_MEMBER_ROLE = DEFAULT_USER_ROLE;

export const INITIAL_ORGANIZATION_FORM: OrganizationFormState = {
    name: "",
    description: "",
};
