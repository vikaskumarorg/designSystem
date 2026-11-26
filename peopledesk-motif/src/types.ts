export type EmployeeStatus = "Active" | "Inactive" | "On Leave";

export interface Employee {
  id: number | string;
  firstName: string;
  lastName: string;
  email: string;
  department: string;
  role: string;
  location: string;
  status: EmployeeStatus;
  joinedDate: string;
  salary: number;
}

export type EmployeeInput = Omit<Employee, "id">;

export function normalizeEmployee(raw: any): Employee {
  const firstName = raw.firstName ?? raw.first_name ?? "";
  const lastName = raw.lastName ?? raw.last_name ?? "";
  const joinedDate = raw.joinedDate ?? raw.joined_date ?? raw.created_at ?? "";
  const status = raw.status ?? "Active";
  return {
    id: raw.id,
    firstName,
    lastName,
    email: raw.email ?? "",
    department: raw.department ?? "Other",
    role: raw.role ?? raw.designation ?? "Employee",
    location: raw.location ?? "Not specified",
    status: status === "active" ? "Active" : status === "inactive" ? "Inactive" : status,
    joinedDate: joinedDate ? String(joinedDate).slice(0, 10) : "",
    salary: Number(raw.salary ?? 0)
  };
}

export function toApiEmployee(employee: EmployeeInput) {
  return {
    first_name: employee.firstName,
    last_name: employee.lastName,
    email: employee.email,
    department: employee.department,
    role: employee.role,
    location: employee.location,
    status: employee.status,
    joined_date: employee.joinedDate,
    salary: employee.salary
  };
}
