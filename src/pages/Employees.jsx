import { useEffect, useState } from "react";
import { UserPlus, Search, Pencil, X } from "lucide-react";
import api from "../api/axios";
import toast from "react-hot-toast";
import "./Tasks.css";
import "./Employees.css";

const initialForm = {
    name: "",
    email: "",
    password: ""
};

export default function Employees() {
    const [employees, setEmployees] = useState([]);
    const [search, setSearch] = useState("");
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const fetchEmployees = async () => {
        try {
            const response = await api.get("/employees");
            setEmployees(response.data);
        } catch {
            toast.error("Failed to load employees");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const openCreate = () => {
        setEditing(null);
        setForm(initialForm);
        setModal(true);
    };

    const openEdit = (employee) => {
        setEditing(employee._id);

        setForm({
            name: employee.name,
            email: employee.email,
            password: ""
        });

        setModal(true);
    };

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            if (editing) {
                await api.put(`/employees/${editing}`, {
                    name: form.name,
                    email: form.email
                });

                toast.success("Employee updated");
            } else {
                await api.post("/employees", form);
                toast.success("Employee created");
            }

            setModal(false);
            fetchEmployees();

        } catch (error) {
            toast.error(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setSaving(false);
        }
    };

    const filteredEmployees = employees.filter(employee =>
        `${employee.name} ${employee.email}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return (
        <div className="tasks-page">

            <div className="tasks-heading">
                <div>
                    <h1>Employees</h1>
                    <p>Manage your team members.</p>
                </div>

                <button
                    className="primary-button"
                    onClick={openCreate}
                >
                    <UserPlus size={18} />
                    Add Employee
                </button>
            </div>

            <div className="task-search">
                <Search size={19} />

                <input
                    placeholder="Search employees..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            <div className="employee-grid">

                {filteredEmployees.map(employee => (
                    <div
                        className="employee-card"
                        key={employee._id}
                    >
                        <div className="employee-card-top">

                            <div className="employee-avatar">
                                {employee.name.charAt(0).toUpperCase()}
                            </div>

                            <button
                                className="edit-button"
                                aria-label="Edit employee"
                                onClick={() => openEdit(employee)}
                            >
                                <Pencil size={17} />
                            </button>

                        </div>

                        <h3>{employee.name}</h3>
                        <p>{employee.email}</p>

                        <span className="employee-role">
                            Employee
                        </span>

                        <div className="employee-joined">
                            Joined: {
                                new Date(employee.createdAt)
                                    .toLocaleDateString()
                            }
                        </div>

                    </div>
                ))}

            </div>

            {!filteredEmployees.length && (
                <p className="empty-message">
                    {loading
                        ? "Loading employees..."
                        : "No employees found"}
                </p>
            )}

            {modal && (
                <div className="task-modal-overlay">
                    <div className="task-modal">

                        <div className="modal-heading">
                            <h2>
                                {editing
                                    ? "Edit Employee"
                                    : "Add Employee"}
                            </h2>

                            <button
                                aria-label="Close"
                                onClick={() => setModal(false)}
                            >
                                <X size={22} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <label>Full Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />

                            <label>Email Address</label>
                            <input
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                required
                            />

                            {!editing && (
                                <>
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        minLength={8}
                                        required
                                    />
                                </>
                            )}

                            <button
                                className="primary-button modal-submit"
                                type="submit"
                                disabled={saving}
                            >
                                {saving
                                    ? "Saving..."
                                    : editing
                                        ? "Update Employee"
                                        : "Create Employee"}
                            </button>

                        </form>
                    </div>
                </div>
            )}

        </div>
    );
}