import type { practitionerType } from "@/shared/constants/types/practitionerType";
import { getPractitionerData } from "@/features/(secure)/practitioner/services/getPractitioner";

export type PractitionerOption = {
  id: string;
  name: string;
  qualification?: string;
};

export const getPractitionerName = (practitioner: practitionerType): string =>
  [
    ...(practitioner.name?.[0]?.given ?? []),
    practitioner.name?.[0]?.family,
  ]
    .filter(Boolean)
    .join(" ")
    .trim();

export const loadPractitioners = async (
  params: { page?: number; limit?: number; q?: string, status?: number } = {},
): Promise<PractitionerOption[]> => {
  const { page = 1, limit = 100, q = "", status = 1 } = params;
  const response = await getPractitionerData({ page, limit, q, status });
  const rows: practitionerType[] = response?.rows ?? [];

  return rows
    .map((item, index) => ({
      id: item.id ?? `practitioner-${index}`,
      name: getPractitionerName(item),
      qualification: item.qualification?.[0]?.code?.text,
    }))
    .filter((item) => item.name.length > 0);
};

export const filterPractitioners = (
  practitioners: PractitionerOption[],
  query: string,
): PractitionerOption[] => {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return practitioners;

  return practitioners.filter((option) =>
    option.name.toLocaleLowerCase().includes(normalizedQuery),
  );
};
