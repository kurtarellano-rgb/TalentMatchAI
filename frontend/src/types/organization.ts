export interface BusinessUnitResponse {
  id: string;
  code: string;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectResponse {
  id: string;
  businessUnitId: string;
  businessUnitName: string;
  name: string;
  description: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessUnitRequest {
  code: string;
  name: string;
  description: string | null;
}

export interface ProjectRequest {
  businessUnitId: string;
  name: string;
  description: string | null;
}