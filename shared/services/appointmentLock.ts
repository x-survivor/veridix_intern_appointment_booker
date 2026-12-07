import { createHash } from "node:crypto";

export function getAppointmentLockName(doctorName: string, date: string) {
  return `appt:${createHash("sha256")
    .update(`${doctorName.trim().toLowerCase()}|${date}`)
    .digest("hex")
    .slice(0, 59)}`;
}
