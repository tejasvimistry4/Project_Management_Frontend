import api from "@/services/api/axios";
import type { MessageResponse } from "@/types/api";
import type {
    AddOrganizationMemberRequest,
    CreateOrganizationRequest,
    Organization,
    OrganizationBase,
    OrganizationMember,
    UpdateOrganizationMemberRoleRequest,
    UpdateOrganizationRequest,
} from "@/types/organization";

export const organizationService = {
    async getOrganizations(): Promise<Organization[]> {
        const response = await api.get<Organization[]>("/organizations");
        return response.data;
    },

    async getOrganizationById(organizationId: string): Promise<Organization> {
        const response = await api.get<Organization>(
            `/organizations/${organizationId}`,
        );
        return response.data;
    },

    async createOrganization(
        data: CreateOrganizationRequest,
    ): Promise<Organization> {
        const response = await api.post<Organization>("/organizations", data);
        return response.data;
    },

    async updateOrganization(
        organizationId: string,
        data: UpdateOrganizationRequest,
    ): Promise<OrganizationBase> {
        const response = await api.patch<OrganizationBase>(
            `/organizations/${organizationId}`,
            data,
        );
        return response.data;
    },

    async getMembers(organizationId: string): Promise<OrganizationMember[]> {
        const response = await api.get<OrganizationMember[]>(
            `/organizations/${organizationId}/members`,
        );
        return response.data;
    },

    async addMember(
        organizationId: string,
        data: AddOrganizationMemberRequest,
    ): Promise<OrganizationMember> {
        const response = await api.post<OrganizationMember>(
            `/organizations/${organizationId}/members`,
            data,
        );
        return response.data;
    },

    async updateMemberRole(
        organizationId: string,
        userId: string,
        data: UpdateOrganizationMemberRoleRequest,
    ): Promise<OrganizationMember> {
        const response = await api.patch<OrganizationMember>(
            `/organizations/${organizationId}/members/${userId}`,
            data,
        );
        return response.data;
    },

    async removeMember(
        organizationId: string,
        userId: string,
    ): Promise<MessageResponse> {
        const response = await api.delete<MessageResponse>(
            `/organizations/${organizationId}/members/${userId}`,
        );
        return response.data;
    },

    async deleteOrganization(organizationId: string): Promise<MessageResponse> {
        const response = await api.delete<MessageResponse>(
            `/organizations/${organizationId}`,
        );
        return response.data;
    },
};
