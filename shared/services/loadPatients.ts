import type { clientsType } from "@/shared/constants/types/clientsType";
import { getClients } from "@/features/(secure)/clients/services/getClients";

export type PatientOption = {
  id: string;
  name: string;
  phone?: string;
  city?: string;
};

export const loadPatients = async (
  params: { page?: number; limit?: number; q?: string } = {},
): Promise<PatientOption[]> => {
  const { page = 1, limit = 100, q = "" } = params;
  const response = await getClients({ page, limit, q });
  const rows: clientsType[] = response?.rows ?? [];

  return rows
    .map((item, index) => ({
      id: String(item.id ?? `patient-${index}`),
      name: item.name?.trim() ?? "",
      phone: item.phone?.trim(),
      city: item.city?.trim(),
    }))
    .filter((item) => item.name.length > 0);
};

export const filterPatients = (
  patients: PatientOption[],
  query: string,
): PatientOption[] => {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return patients;

  return patients.filter(
    (option) =>
      option.name.toLocaleLowerCase().includes(normalizedQuery) ||
      Boolean(option.phone?.toLocaleLowerCase().includes(normalizedQuery)),
  );
};
