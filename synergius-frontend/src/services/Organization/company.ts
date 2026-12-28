

import api from '../api';
import type { Company, CompanyFormData } from '../../types/organization';
import type { ActiveStatus } from '../../types/organization';

export const getAllCompanies = async (): Promise<Company[]> => {
  const response = await api.get<Company[]>('/Company');
  return response.data;
};

export const getCompanyById = async (id: number): Promise<Company> => {
  const response = await api.get<Company>(`/Company/${id}`);
  return response.data;
};

export const createCompany = async (company: CompanyFormData): Promise<Company> => {
  const response = await api.post<Company>('/Company', company);
  return response.data;
};

export const updateCompany = async (
  id: number,
  company: Partial<CompanyFormData> | { status: ActiveStatus },
): Promise<Company> => {
  const response = await api.put<Company>(`/Company/${id}`, company);
  return response.data;
};

export const deleteCompany = async (id: number): Promise<void> => {
  await api.delete(`/Company/${id}`);
};
