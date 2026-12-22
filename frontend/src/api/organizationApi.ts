import { apiRequest } from './apiClient';

import type {
  BusinessUnitResponse,
  BusinessUnitRequest,
  ProjectResponse,
  ProjectRequest,
} from '../types/organization';

export const organizationApi = {

  getBusinessUnits(
    activeOnly = true,
    signal?: AbortSignal,
  ): Promise<BusinessUnitResponse[]> {

    return apiRequest<BusinessUnitResponse[]>(
      `/business-units?activeOnly=${activeOnly}`,
      { signal },
    );
  },

  getBusinessUnitById(
    id: string,
  ): Promise<BusinessUnitResponse> {

    return apiRequest<BusinessUnitResponse>(
      `/business-units/${encodeURIComponent(id)}`,
    );
  },

  createBusinessUnit(
    request: BusinessUnitRequest,
  ): Promise<BusinessUnitResponse> {

    return apiRequest<BusinessUnitResponse>(
      '/business-units',
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );
  },

  getProjects(
    businessUnitId: string,
    activeOnly = true,
    signal?: AbortSignal,
  ): Promise<ProjectResponse[]> {

    const params = new URLSearchParams({
      businessUnitId,
      activeOnly: String(activeOnly),
    });

    return apiRequest<ProjectResponse[]>(
      `/projects?${params.toString()}`,
      { signal },
    );
  },

  getProjectById(
    id: string,
  ): Promise<ProjectResponse> {

    return apiRequest<ProjectResponse>(
      `/projects/${encodeURIComponent(id)}`,
    );
  },

  createProject(
    request: ProjectRequest,
  ): Promise<ProjectResponse> {

    return apiRequest<ProjectResponse>(
      '/projects',
      {
        method: 'POST',
        body: JSON.stringify(request),
      },
    );
  },
};