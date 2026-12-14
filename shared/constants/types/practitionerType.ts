export type PractitionerIdentifier = {
  system: string;
  value: string;
};

export type PractitionerNameUse =
  | "usual"
  | "official"
  | "temp"
  | "nickname"
  | "anonymous"
  | "old"
  | "maiden";

export type PractitionerName = {
  use: PractitionerNameUse;
  family: string;
  given: string[];
};

export type PractitionerTelecom = {
  system: "phone" | "email";
  value: string;
};

export type PractitionerGender = "male" | "female" | "other" | "unknown";

export type PractitionerAddress = {
  city: string;
  country: string;
};

export type PractitionerQualification = {
  code: {
    text: string;
  };
  issuer: {
    display: string;
  };
};

export type practitionerType = {
  resourceType: "Practitioner";
  id?: string;
  active: boolean;
  identifier?: PractitionerIdentifier[];
  name: PractitionerName[];
  telecom: PractitionerTelecom[];
  gender: PractitionerGender | "";
  birthDate: string;
  address: PractitionerAddress[];
  qualification: PractitionerQualification[];
};
