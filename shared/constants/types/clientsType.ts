export type clientsType = {
    id?: number | string,
    name: string,
    email?: string | undefined,
    phone: string,
    sex: "male" | "female" | "other" | "prefer-not-to-say",
    dob: string,
    country: string,
    state: string,
    city: string,
    street_address: string
}
