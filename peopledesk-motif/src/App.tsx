import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BriefcaseBusiness, Building2,
  CalendarDays, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Download,
  LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings,
  SlidersHorizontal, Users, UserCheck, UserRoundPlus, X, Pencil, Trash2, Eye
} from "lucide-react";
import { seedEmployees } from "./data/seed";
import { employeeApi } from "./services/employeeApi";
import EmployeeModal from "./components/EmployeeModal";
import type { Employee, EmployeeInput, EmployeeStatus } from "./types";

type Page = "dashboard" | "employees";
const PAGE_SIZE = 8;
const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const initials = (e: Employee) => `${e.firstName[0] ?? ""}${e.lastName[0] ?? ""}`.toUpperCase();
const colors = ["#e8efff", "#fceee8", "#e8f7ef", "#f3eafd", "#fff4df", "#e5f4f7"];

export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [page, setPage] = useState<Page>("dashboard");
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All departments");
  const [status, setStatus] = useState("All statuses");
  const [pageNumber, setPageNumber] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Employee | null>(null);
  const [viewing, setViewing] = useState<Employee | null>(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    employeeApi.getAll()
      .then(data => { setEmployees(data); setApiOnline(true); })
      .catch(() => { setEmployees(seedEmployees); setApiOnline(false); })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const departments = useMemo(() => ["All departments", ...Array.from(new Set(employees.map(e => e.department))).sort()], [employees]);
  const filtered = useMemo(() => employees.filter(e => {
    const text = `${e.firstName} ${e.lastName} ${e.email} ${e.role} ${e.department}`.toLowerCase();
    return text.includes(query.toLowerCase()) &&
      (department === "All departments" || e.department === department) &&
      (status === "All statuses" || e.status === status);
  }), [employees, query, department, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((pageNumber - 1) * PAGE_SIZE, pageNumber * PAGE_SIZE);
  const active = employees.filter(e => e.status === "Active").length;
  const onLeave = employees.filter(e => e.status === "On Leave").length;
  const newThisMonth = employees.filter(e => {
    const d = new Date(e.joinedDate);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;
  const deptCounts = departments.slice(1).map(name => ({ name, count: employees.filter(e => e.department === name).length })).sort((a,b) => b.count-a.count);
  const maxDept = Math.max(1, ...deptCounts.map(d => d.count));

  async function saveEmployee(data: EmployeeInput) {
    if (editing) {
      if (apiOnline) {
        const updated = await employeeApi.update(editing.id, data);
        setEmployees(list => list.map(e => e.id === editing.id ? { ...updated, id: editing.id } : e));
      } else {
        setEmployees(list => list.map(e => e.id === editing.id ? { ...data, id: editing.id } : e));
      }
      setNotice("Employee updated successfully.");
    } else {
      if (apiOnline) {
        const created = await employeeApi.create(data);
        setEmployees(list => [created, ...list]);
      } else {
        setEmployees(list => [{ ...data, id: Date.now() }, ...list]);
      }
      setNotice("Employee added successfully.");
    }
    setEditing(null);
  }

  async function deleteEmployee(employee: Employee) {
    if (!window.confirm(`Delete ${employee.firstName} ${employee.lastName}? This action cannot be undone.`)) return;
    try {
      if (apiOnline) await employeeApi.remove(employee.id);
      setEmployees(list => list.filter(e => e.id !== employee.id));
      setNotice("Employee deleted.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not delete employee.");
    }
  }

  function exportCsv() {
    const headers = ["ID","First Name","Last Name","Email","Department","Role","Location","Status","Joined Date","Salary"];
    const rows = filtered.map(e => [e.id,e.firstName,e.lastName,e.email,e.department,e.role,e.location,e.status,e.joinedDate,e.salary]);
    const csv = [headers, ...rows].map(row => row.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = "employees.csv"; a.click(); URL.revokeObjectURL(url);
  }

  function openAdd() { setEditing(null); setModalOpen(true); }
  function openEdit(e: Employee) { setEditing(e); setModalOpen(true); }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand"><div className="brand-mark"><Users size={21}/></div><span>people<span className="brand-accent">desk</span></span><button className="mobile-close" onClick={() => setMobileNav(false)}><X/></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="nav-list">
          <button className={`nav-item ${page === "dashboard" ? "active" : ""}`} onClick={() => { setPage("dashboard"); setMobileNav(false); }}><LayoutDashboard size={18}/>Dashboard</button>
          <button className={`nav-item ${page === "employees" ? "active" : ""}`} onClick={() => { setPage("employees"); setMobileNav(false); }}><Users size={18}/>Employees<span className="nav-count">{employees.length}</span></button>
          <button className="nav-item" onClick={() => setNotice("Department directory is included in the employee filters.")}><Building2 size={18}/>Departments</button>
          <button className="nav-item" onClick={() => setNotice("Reports are available through CSV export.")}><Activity size={18}/>Reports</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-label">PREFERENCES</div>
          <button className="nav-item" onClick={() => setNotice("Settings will be available in a future module.")}><Settings size={18}/>Settings</button>
          <button className="nav-item" onClick={() => setNotice("Contact your PeopleDesk administrator for help.")}><CircleHelp size={18}/>Help & support</button>
          <div className="profile-card"><div className="profile-avatar">VK</div><div className="profile-copy"><strong>Vikas Kumar</strong><span>Administrator</span></div><MoreHorizontal size={19}/></div>
        </div>
      </aside>
      {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{page === "dashboard" ? "Dashboard" : "Employees"}</strong></div></div>
          <div className="topbar-right"><div className="today-chip"><CalendarDays size={15}/>{new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div><button className="icon-button notification" onClick={() => setNotice("You are all caught up.")} aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">VK</div></div>
        </header>

        <div className="content">
          {!apiOnline && !loading && <div className="api-warning"><span><strong>Demo mode:</strong> Could not connect to the API. Showing sample employees; changes are stored in this browser session only.</span><button onClick={() => window.location.reload()}>Retry connection</button></div>}
          {page === "dashboard" ? (
            <>
              <div className="page-heading"><div><div className="eyebrow">OVERVIEW</div><h1>Good afternoon, Vikas <span className="wave">✦</span></h1><p>Here’s what’s happening with your people today.</p></div><button className="button button-primary" onClick={openAdd}><Plus size={17}/> Add employee</button></div>
              <section className="stats-grid">
                <StatCard title="Total employees" value={employees.length} detail="Across all departments" icon={<Users/>} tone="blue" trend="+8.2%" />
                <StatCard title="Active employees" value={active} detail={`${employees.length ? Math.round(active/employees.length*100) : 0}% of total workforce`} icon={<UserCheck/>} tone="green" trend="+4.6%" />
                <StatCard title="New this month" value={newThisMonth} detail="Recently onboarded" icon={<UserRoundPlus/>} tone="purple" trend="This month" />
                <StatCard title="On leave" value={onLeave} detail="Currently away" icon={<CalendarDays/>} tone="orange" trend="Current" />
              </section>
              <section className="dashboard-grid">
                <div className="panel department-panel">
                  <div className="panel-heading"><div><h2>Department overview</h2><p>Employee distribution by team</p></div><button className="subtle-select" onClick={() => setPage("employees")}>View employees <ChevronRight size={15}/></button></div>
                  {deptCounts.length ? <div className="department-bars">{deptCounts.slice(0,6).map((d,i) => <div className="dept-row" key={d.name}><div className="dept-meta"><span>{d.name}</span><strong>{d.count}</strong></div><div className="bar-track"><div className="bar-fill" style={{width:`${d.count/maxDept*100}%`, background:["#3478df","#28a879","#8b65d8","#e4a13b","#e47d69","#50a5b5"][i%6]}}/></div></div>)}</div> : <EmptyState title="No department data" text="Add employees to see team distribution."/>}
                </div>
                <div className="panel quick-panel">
                  <div className="panel-heading"><div><h2>Workforce snapshot</h2><p>Current employee status</p></div><span className="live-dot">Live</span></div>
                  <div className="snapshot-total"><strong>{employees.length}</strong><span>Total workforce</span></div>
                  <div className="snapshot-track"><span style={{width:`${employees.length ? active/employees.length*100 : 0}%`}}/><span style={{width:`${employees.length ? onLeave/employees.length*100 : 0}%`}}/></div>
                  <div className="legend-row"><span><i className="legend-dot green"/>Active <b>{active}</b></span><span><i className="legend-dot orange"/>On leave <b>{onLeave}</b></span><span><i className="legend-dot gray"/>Inactive <b>{employees.length-active-onLeave}</b></span></div>
                  <div className="quick-divider"/>
                  <div className="quick-link-row"><div className="quick-icon"><UserRoundPlus size={17}/></div><div><strong>Add a team member</strong><span>Create a new employee profile</span></div><button onClick={openAdd} aria-label="Add team member"><Plus size={18}/></button></div>
                  <div className="quick-link-row"><div className="quick-icon purple"><Download size={17}/></div><div><strong>Export employee list</strong><span>Download a CSV report</span></div><button onClick={exportCsv} aria-label="Export employee list"><Download size={17}/></button></div>
                </div>
              </section>
              <section className="panel recent-panel">
                <div className="panel-heading"><div><h2>Recently added employees</h2><p>Your latest team members</p></div><button className="subtle-select" onClick={() => setPage("employees")}>View all <ChevronRight size={15}/></button></div>
                <EmployeeTable employees={[...employees].sort((a,b) => b.joinedDate.localeCompare(a.joinedDate)).slice(0,5)} onView={setViewing} onEdit={openEdit} onDelete={deleteEmployee} compact />
              </section>
            </>
          ) : (
            <>
              <div className="page-heading"><div><div className="eyebrow">PEOPLE DIRECTORY</div><h1>Employees</h1><p>Manage your people, roles and employee information.</p></div><button className="button button-primary" onClick={openAdd}><Plus size={17}/> Add employee</button></div>
              <section className="panel employee-panel">
                <div className="employee-toolbar"><div><h2>All employees <span className="count-pill">{filtered.length}</span></h2><p>View and manage your employee directory.</p></div><button className="button button-secondary" onClick={exportCsv}><Download size={16}/> Export CSV</button></div>
                <div className="filters-row">
                  <div className="search-box"><Search size={17}/><input value={query} onChange={e => {setQuery(e.target.value);setPageNumber(1);}} placeholder="Search by name, email or role..." /></div>
                  <div className="filter-control"><SlidersHorizontal size={16}/><select value={department} onChange={e => {setDepartment(e.target.value);setPageNumber(1);}}>{departments.map(d => <option key={d}>{d}</option>)}</select></div>
                  <div className="filter-control"><select value={status} onChange={e => {setStatus(e.target.value);setPageNumber(1);}}><option>All statuses</option><option>Active</option><option>Inactive</option><option>On Leave</option></select><ChevronDown size={14}/></div>
                </div>
                {loading ? <div className="loading-state">Loading employees...</div> : <EmployeeTable employees={visible} onView={setViewing} onEdit={openEdit} onDelete={deleteEmployee}/>}
                <div className="pagination"><span>Showing <strong>{filtered.length ? (pageNumber-1)*PAGE_SIZE+1 : 0}-{Math.min(pageNumber*PAGE_SIZE,filtered.length)}</strong> of <strong>{filtered.length}</strong> employees</span><div><button disabled={pageNumber===1} onClick={() => setPageNumber(p=>p-1)} aria-label="Previous page"><ChevronLeft size={17}/></button><span>Page {pageNumber} of {totalPages}</span><button disabled={pageNumber===totalPages} onClick={() => setPageNumber(p=>p+1)} aria-label="Next page"><ChevronRight size={17}/></button></div></div>
              </section>
            </>
          )}
          <footer className="footer"><span>© {new Date().getFullYear()} PeopleDesk. All rights reserved.</span><span>Employee management made simple.</span></footer>
        </div>
      </main>

      <EmployeeModal open={modalOpen} employee={editing} onClose={() => {setModalOpen(false);setEditing(null);}} onSave={saveEmployee}/>
      {viewing && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setViewing(null)}><section className="modal-panel detail-modal"><div className="modal-heading"><div><h2>Employee profile</h2><p>Employee information and employment details.</p></div><button className="icon-button" onClick={()=>setViewing(null)}><X/></button></div><div className="detail-person"><div className="employee-avatar large">{initials(viewing)}</div><div><h3>{viewing.firstName} {viewing.lastName}</h3><p>{viewing.role}</p><StatusBadge status={viewing.status}/></div></div><div className="detail-grid">{[["Email",viewing.email],["Department",viewing.department],["Location",viewing.location],["Joining date",viewing.joinedDate || "—"],["Annual salary",money(viewing.salary)]].map(([k,v])=><div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div><div className="modal-actions"><button className="button button-secondary" onClick={()=>setViewing(null)}>Close</button><button className="button button-primary" onClick={()=>{setViewing(null);openEdit(viewing);}}><Pencil size={15}/> Edit employee</button></div></section></div>}
      {notice && <div className="toast" role="status">{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
    </div>
  );
}

function StatCard({title,value,detail,icon,tone,trend}:{title:string;value:number;detail:string;icon:ReactNode;tone:string;trend:string}) {
  return <div className="stat-card"><div className="stat-top"><span>{title}</span><div className={`stat-icon ${tone}`}>{icon}</div></div><div className="stat-value">{value.toLocaleString("en-IN")}</div><div className="stat-bottom"><span>{detail}</span><span className="stat-trend">{trend.startsWith("+")?<ArrowUpRight size={13}/>:null}{trend}</span></div></div>;
}

function StatusBadge({status}:{status:EmployeeStatus}) {
  return <span className={`status-badge ${status.toLowerCase().replace(" ","-")}`}><i/>{status}</span>;
}

function EmployeeTable({employees,onView,onEdit,onDelete,compact=false}:{employees:Employee[];onView:(e:Employee)=>void;onEdit:(e:Employee)=>void;onDelete:(e:Employee)=>void;compact?:boolean}) {
  if (!employees.length) return <EmptyState title="No employees found" text="Try changing your filters or add a new employee." />;
  return <div className="table-wrap"><table className="employee-table"><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>JOB TITLE</th>{!compact&&<th>LOCATION</th>}<th>STATUS</th><th>JOINED</th><th/></tr></thead><tbody>{employees.map((e,i)=><tr key={e.id}><td><button className="employee-cell" onClick={()=>onView(e)}><span className="employee-avatar" style={{background:colors[i%colors.length]}}>{initials(e)}</span><span><strong>{e.firstName} {e.lastName}</strong><small>{e.email}</small></span></button></td><td><span className="department-label">{e.department}</span></td><td>{e.role}</td>{!compact&&<td>{e.location}</td>}<td><StatusBadge status={e.status}/></td><td className="date-cell">{e.joinedDate || "—"}</td><td><div className="row-actions"><button title="View" onClick={()=>onView(e)}><Eye size={15}/></button><button title="Edit" onClick={()=>onEdit(e)}><Pencil size={15}/></button><button title="Delete" onClick={()=>onDelete(e)}><Trash2 size={15}/></button></div></td></tr>)}</tbody></table></div>;
}

function EmptyState({title,text}:{title:string;text:string}) {
  return <div className="empty-state"><div><BriefcaseBusiness size={22}/></div><strong>{title}</strong><span>{text}</span></div>;
}
