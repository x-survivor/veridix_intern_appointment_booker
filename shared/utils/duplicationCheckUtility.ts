import { RowDataPacket } from "mysql2";
import { PoolConnection } from "mysql2/promise";
import { createPatientHash, type PatientHashInput } from "./hashData";

const duplicationCheckForPatients = async (
  data: PatientHashInput,
  connection: PoolConnection,
) => {
  const dataHash = createPatientHash(data);
  const [rows] = await connection.execute<RowDataPacket[]>(
    "SELECT 1 FROM patients WHERE patient_hash = ? LIMIT 1",
    [dataHash],
  );
  return rows.length > 0;
};

export { duplicationCheckForPatients };
