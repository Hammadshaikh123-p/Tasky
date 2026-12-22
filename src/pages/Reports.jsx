import { useEffect, useState } from "react";
import {
    Users,
    CheckCircle,
    ClipboardList,
    TrendingUp
} from "lucide-react";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import api from "../api/axios";
import "./Reports.css";

export default function Reports() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReports = async () => {
            try {
                const response = await api.get(
                    "/dashboard/performance"
                );

                setEmployees(response.data);
            } catch {
                setError("Failed to load reports");
            } finally {
                setLoading(false);
            }
        };

        fetchReports();
    }, []);

    const totalTasks = employees.reduce(
        (sum, item) => sum + item.totalTasks, 0
    );

    const completedTasks = employees.reduce(
        (sum, item) => sum + item.completedTasks, 0
    );

    const completionRate = totalTasks
        ? Math.round(completedTasks / totalTasks * 100)
        : 0;

    const stats = [
        {
            title: "Total Employees",
            value: employees.length,
            icon: Users,
            color: "#4f46e5"
        },
        {
            title: "Assigned Tasks",
            value: totalTasks,
            icon: ClipboardList,
            color: "#2563eb"
        },
        {
            title: "Completed Tasks",
            value: completedTasks,
            icon: CheckCircle,
            color: "#16a34a"
        },
        {
            title: "Completion Rate",
            value: `${completionRate}%`,
            icon: TrendingUp,
            color: "#ea580c"
        }
    ];

    if (loading) return <p>Loading reports...</p>;

    if (error) return <p>{error}</p>;

    return (
        <div className="reports-page">

            <div className="tasks-heading">
                <div>
                    <h1>Performance Reports</h1>
                    <p>
                        Monitor employee productivity and task progress.
                    </p>
                </div>
            </div>

            <div className="reports-stats">

                {stats.map(item => {
                    const Icon = item.icon;

                    return (
                        <div
                            className="report-stat"
                            key={item.title}
                        >
                            <div
                                className="report-icon"
                                style={{
                                    color: item.color,
                                    background: `${item.color}15`
                                }}
                            >
                                <Icon size={24} />
                            </div>

                            <div>
                                <p>{item.title}</p>
                                <h2>{item.value}</h2>
                            </div>
                        </div>
                    );
                })}

            </div>

            <div className="report-card">

                <h3>Employee Task Performance</h3>

                <ResponsiveContainer
                    width="100%"
                    height={320}
                >
                    <BarChart data={employees}>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Legend />

                        <Bar
                            dataKey="completedTasks"
                            name="Completed"
                            fill="#16a34a"
                            radius={[5, 5, 0, 0]}
                        />

                        <Bar
                            dataKey="remainingTasks"
                            name="Remaining"
                            fill="#6366f1"
                            radius={[5, 5, 0, 0]}
                        />

                        <Bar
                            dataKey="overdueTasks"
                            name="Overdue"
                            fill="#dc2626"
                            radius={[5, 5, 0, 0]}
                        />

                    </BarChart>
                </ResponsiveContainer>

            </div>

            <div className="report-card">

                <h3>Employee Performance Summary</h3>

                <div className="table-wrapper">

                    <table className="dashboard-table">

                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Total Tasks</th>
                                <th>Completed</th>
                                <th>Remaining</th>
                                <th>Overdue</th>
                                <th>Performance</th>
                            </tr>
                        </thead>

                        <tbody>

                            {employees.map(employee => (
                                <tr key={employee.employeeId}>

                                    <td>
                                        <div className="report-employee">

                                            <div className="report-avatar">
                                                {employee.name.charAt(0)}
                                            </div>

                                            <div>
                                                <strong>
                                                    {employee.name}
                                                </strong>

                                                <small>
                                                    {employee.email}
                                                </small>
                                            </div>

                                        </div>
                                    </td>

                                    <td>{employee.totalTasks}</td>

                                    <td className="report-green">
                                        {employee.completedTasks}
                                    </td>

                                    <td>
                                        {employee.remainingTasks}
                                    </td>

                                    <td className="report-red">
                                        {employee.overdueTasks}
                                    </td>

                                    <td>
                                        <div className="report-progress">

                                            <div className="report-track">

                                                <div
                                                    className="report-fill"
                                                    style={{
                                                        width:
                                                            `${employee.completionRate}%`
                                                    }}
                                                />

                                            </div>

                                            <strong>
                                                {employee.completionRate}%
                                            </strong>

                                        </div>
                                    </td>

                                </tr>
                            ))}

                        </tbody>

                    </table>

                    {!employees.length && (
                        <p className="empty-message">
                            No employee reports available.
                        </p>
                    )}

                </div>

            </div>

        </div>
    );
}