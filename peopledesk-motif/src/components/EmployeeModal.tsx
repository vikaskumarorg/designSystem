import { useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Employee, EmployeeInput, EmployeeStatus } from "../types";

interface Props {
  open: boolean;
  employee: Employee | null;
  onClose: () => void;
  onSave: (data: EmployeeInput) => Promise<void>;
}

const blank: EmployeeInput = {
  firstName: "", lastName: "", email: "", department: "Engineering",
  role: "", location: "Delhi", status: "Active",
  joinedDate: new Date().toISOString().slice(0, 10), salary: 0
};

export default function EmployeeModal({ open, employee, onClose, onSave }: Props) {
  const [form, setForm] = useState<EmployeeInput>(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(employee ? {
        firstName: employee.firstName, lastName: employee.lastName, email: employee.email,
        department: employee.department, role: employee.role, location: employee.location,
        status: employee.status, joinedDate: employee.joinedDate, salary: employee.salary
      } : blank);
      setError("");
    }
  }, [open, employee]);

  if (!open) return null;

  const change = (key: keyof EmployeeInput, value: string | number) =>
    setForm(current => ({ ...current, [key]: value }));

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.firstName.trim() || !form.lastName.trim() || !form.role.trim()) {
      setError("First name, last name and job title are required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError("Please enter a valid email address.");
      return;
    }
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save employee.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="employee-modal-title">
        <div className="modal-heading">
          <div>
            <h2 id="employee-modal-title">{employee ? "Edit employee" : "Add employee"}</h2>
            <p>Enter the employee details below.</p>
          </div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19}/></button>
        </div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label>First name *<input value={form.firstName} onChange={e => change("firstName", e.target.value)} placeholder="e.g. Aarav" required /></label>
            <label>Last name *<input value={form.lastName} onChange={e => change("lastName", e.target.value)} placeholder="e.g. Sharma" required /></label>
            <label className="span-2">Work email *<input type="email" value={form.email} onChange={e => change("email", e.target.value)} placeholder="name@company.com" required /></label>
            <label>Department<select value={form.department} onChange={e => change("department", e.target.value)}>
              {["Engineering", "Design", "Human Resources", "Marketing", "Finance", "Operations", "Sales", "Other"].map(x => <option key={x}>{x}</option>)}
            </select></label>
            <label>Job title *<input value={form.role} onChange={e => change("role", e.target.value)} placeholder="e.g. UI Developer" required /></label>
            <label>Location<input value={form.location} onChange={e => change("location", e.target.value)} placeholder="City" /></label>
            <label>Status<select value={form.status} onChange={e => change("status", e.target.value as EmployeeStatus)}>
              <option>Active</option><option>Inactive</option><option>On Leave</option>
            </select></label>
            <label>Joining date<input type="date" value={form.joinedDate} onChange={e => change("joinedDate", e.target.value)} /></label>
            <label>Annual salary (INR)<input type="number" min="0" value={form.salary} onChange={e => change("salary", Number(e.target.value))} /></label>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving..." : employee ? "Save changes" : "Add employee"}</button>
          </div>
        </form>
      </section>
    </div>
  );
}
