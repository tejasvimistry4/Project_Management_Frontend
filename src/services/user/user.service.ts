import api from "@/services/api/axios";
import type { OrganizationMemberUser } from "@/types/organization";

export const userService = {
    async getUsers(): Promise<OrganizationMemberUser[]> {
        const response = await api.get<OrganizationMemberUser[]>("/users");
        return response.data;
    },
};

