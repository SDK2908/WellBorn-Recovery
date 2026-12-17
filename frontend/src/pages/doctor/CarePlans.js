
import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout";
import InfoCard from "../../components/InfoCard";
import { apiFetch } from "../../api/api";

const cardStyle = {
    background: "var(--bg-surface)",
    border: "1px solid var(--border-light)",
    borderRadius: "12px",
    padding: "24px"
};

const inputStyle = {
    width: "100%",
    padding: "10px",
    marginTop: "8px",
    border: "1px solid var(--border-light)",
    borderRadius: "8px",
    boxSizing: "border-box"
};

const instructionFields = [
    ["exercisePlan", "Exercise Plan"],
    ["nutritionPlan", "Nutrition Plan"],
    ["medicationPlan", "Medication Guidance"],
    ["lifestyleRecommendations", "Lifestyle Recommendations"]
];

function today() {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0")
    ].join("-");
}

function emptyForm(motherId = "") {
    return {
        motherId,
        planTitle: "",
        exercisePlan: "",
        nutritionPlan: "",
        medicationPlan: "",
        lifestyleRecommendations: "",
        nextFollowUpDate: "",
        status: "Active"
    };
}

function getStatus(plan) {
    const status = String(plan.status || "")
        .trim()
        .toLowerCase();

    return status === "canceled"
        ? "cancelled"
        : status;
}

function statusStyle(status) {
    const styles = {
        active: {
            background: "#dbeafe",
            color: "#1d4ed8"
        },
        completed: {
            background: "#dcfce7",
            color: "#166534"
        },
        cancelled: {
            background: "#fee2e2",
            color: "#991b1b"
        }
    };

    return styles[status] || {
        background: "#f3f4f6",
        color: "#374151"
    };
}

function CarePlans() {

    const [searchParams] = useSearchParams();

    const requestedMother =
        searchParams.get("motherId") || "";

    const [carePlans, setCarePlans] = useState([]);
    const [mothers, setMothers] = useState([]);

    const [patientFilter, setPatientFilter] =
        useState(requestedMother);

    const [statusFilter, setStatusFilter] =
        useState("");

    const [showForm, setShowForm] =
        useState(Boolean(requestedMother));

    const [editingPlan, setEditingPlan] =
        useState(null);

    const [form, setForm] = useState(
        () => emptyForm(requestedMother)
    );

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [formError, setFormError] = useState("");
    const [success, setSuccess] = useState("");

    const loadData = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const [plans, patients] =
                await Promise.all([
                    apiFetch("/careplan/doctor"),
                    apiFetch("/mother/my")
                ]);

            setCarePlans(
                Array.isArray(plans) ? plans : []
            );

            setMothers(
                Array.isArray(patients) ? patients : []
            );

        } catch (err) {

            setError(
                err.message || "Unable to load care plans."
            );

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const updateField = (key, value) => {

        setForm(previous => ({
            ...previous,
            [key]: value
        }));
    };

    const startCreate = () => {

        setEditingPlan(null);
        setForm(emptyForm(patientFilter));
        setFormError("");
        setSuccess("");
        setShowForm(true);
    };

    const startEdit = plan => {

        setEditingPlan(plan);

        setForm({
            motherId: String(plan.mother?.id || ""),
            planTitle: plan.planTitle || "",
            exercisePlan: plan.exercisePlan || "",
            nutritionPlan: plan.nutritionPlan || "",
            medicationPlan: plan.medicationPlan || "",
            lifestyleRecommendations:
                plan.lifestyleRecommendations || "",
            nextFollowUpDate:
                plan.nextFollowUpDate || "",
            status: "Active"
        });

        setFormError("");
        setSuccess("");
        setShowForm(true);

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    const savePlan = async event => {

        event.preventDefault();

        if (saving) return;

        setFormError("");
        setSuccess("");

        if (!mothers.some(
            mother => String(mother.id) === form.motherId
        )) {
            setFormError("Select an assigned patient.");
            return;
        }

        if (!form.planTitle.trim()) {
            setFormError("Plan title is required.");
            return;
        }

        if (!instructionFields.some(
            ([key]) => form[key].trim()
        )) {
            setFormError(
                "Enter at least one care plan instruction."
            );
            return;
        }

        if (
            form.nextFollowUpDate &&
            form.nextFollowUpDate < today() &&
            form.nextFollowUpDate !==
                editingPlan?.nextFollowUpDate
        ) {
            setFormError(
                "New follow-up dates cannot be in the past."
            );
            return;
        }

        const { motherId, ...payload } = form;

        payload.planTitle = payload.planTitle.trim();

        payload.nextFollowUpDate =
            payload.nextFollowUpDate || null;

        setSaving(true);

        try {

            await apiFetch(
                editingPlan
                    ? `/careplan/${editingPlan.id}`
                    : `/careplan/${motherId}`,
                {
                    method: editingPlan ? "PUT" : "POST",
                    body: JSON.stringify(payload)
                }
            );

            setSuccess(
                editingPlan
                    ? "Care plan updated successfully."
                    : "Care plan created successfully."
            );

            setShowForm(false);
            setEditingPlan(null);
            setForm(emptyForm());

            await loadData();

        } catch (err) {

            setFormError(
                err.message || "Unable to save care plan."
            );

        } finally {

            setSaving(false);
        }
    };

    const changeStatus = async (plan, status) => {

        if (saving) return;

        const confirmed = window.confirm(
            `Mark "${plan.planTitle}" as ${status}? ` +
            "The plan will remain in history and " +
            "will no longer be editable."
        );

        if (!confirmed) return;

        setSaving(true);
        setError("");
        setSuccess("");

        try {

            await apiFetch(
                `/careplan/${plan.id}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({ status })
                }
            );

            if (editingPlan?.id === plan.id) {
                setShowForm(false);
                setEditingPlan(null);
                setForm(emptyForm());
            }

            setSuccess(
                `Care plan marked as ${status.toLowerCase()}.`
            );

            await loadData();

        } catch (err) {

            setError(
                err.message || "Unable to update plan status."
            );

        } finally {

            setSaving(false);
        }
    };

    const visiblePlans = carePlans.filter(plan => {

        const patientMatches =
            !patientFilter ||
            String(plan.mother?.id) === patientFilter;

        const statusMatches =
            !statusFilter ||
            getStatus(plan) === statusFilter;

        return patientMatches && statusMatches;
    });

    const countStatus = status =>
        carePlans.filter(
            plan => getStatus(plan) === status
        ).length;

    return (

        <DashboardLayout>

            <div style={{
                display: "flex",
                flexDirection: "column",
                gap: "24px"
            }}>

                <header style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "16px"
                }}>

                    <div>
                        <h1>Care Plans</h1>

                        <p style={{
                            color: "var(--text-secondary)"
                        }}>
                            Create and manage personalized
                            postpartum recovery plans.
                        </p>
                    </div>

                    <button
                        onClick={startCreate}
                        disabled={
                            loading || saving || !!error
                        }
                    >
                        + New Care Plan
                    </button>

                </header>

                {success && (
                    <p role="status" style={{
                        color: "#15803d"
                    }}>
                        {success}
                    </p>
                )}

                {error && (
                    <div role="alert" style={cardStyle}>

                        <p style={{ color: "#b91c1c" }}>
                            {error}
                        </p>

                        <button onClick={loadData}>
                            Try Again
                        </button>

                    </div>
                )}

                <div style={{
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(auto-fit, minmax(180px, 1fr))",
                    gap: "20px",
                    alignItems: "start"
                }}>

                    {[
                        ["Total Care Plans", carePlans.length],
                        ["Active Plans", countStatus("active")],
                        ["Completed", countStatus("completed")],
                        ["Cancelled", countStatus("cancelled")]
                    ].map(([title, value]) => (

                        <InfoCard
                            key={title}
                            title={title}
                            value={
                                loading || error ? "—" : value
                            }
                        />

                    ))}

                </div>

                {showForm && !loading && !error && (

                    <form
                        onSubmit={savePlan}
                        style={cardStyle}
                    >

                        <h2 style={{ marginTop: 0 }}>
                            {editingPlan
                                ? "Edit Care Plan"
                                : "Create Care Plan"}
                        </h2>

                        <fieldset
                            disabled={saving}
                            style={{
                                border: 0,
                                padding: 0,
                                margin: 0,
                                minWidth: 0
                            }}
                        >

                            <div style={{
                                display: "grid",
                                gridTemplateColumns:
                                    "repeat(auto-fit, minmax(220px, 1fr))",
                                gap: "20px"
                            }}>

                                <label>

                                    Select Patient

                                    <select
                                        required
                                        disabled={!!editingPlan}
                                        value={form.motherId}
                                        onChange={e =>
                                            updateField(
                                                "motherId",
                                                e.target.value
                                            )
                                        }
                                        style={inputStyle}
                                    >

                                        <option value="">
                                            Choose patient
                                        </option>

                                        {mothers.map(mother => (

                                            <option
                                                key={mother.id}
                                                value={String(mother.id)}
                                            >
                                                {mother.fullName}
                                            </option>

                                        ))}

                                    </select>

                                </label>

                                <label>

                                    Plan Title

                                    <input
                                        required
                                        maxLength={255}
                                        value={form.planTitle}
                                        onChange={e =>
                                            updateField(
                                                "planTitle",
                                                e.target.value
                                            )
                                        }
                                        style={inputStyle}
                                    />

                                </label>

                                {instructionFields.map(
                                    ([key, label]) => (

                                        <label key={key}>

                                            {label}

                                            <textarea
                                                rows={5}
                                                maxLength={1000}
                                                value={form[key]}
                                                onChange={e =>
                                                    updateField(
                                                        key,
                                                        e.target.value
                                                    )
                                                }
                                                style={inputStyle}
                                            />

                                            <small>
                                                {form[key].length}/1000
                                            </small>

                                        </label>
                                    )
                                )}

                                <label>

                                    Next Follow-Up Date

                                    <input
                                        type="date"
                                        min={
                                            editingPlan
                                                ? undefined
                                                : today()
                                        }
                                        value={form.nextFollowUpDate}
                                        onChange={e =>
                                            updateField(
                                                "nextFollowUpDate",
                                                e.target.value
                                            )
                                        }
                                        style={inputStyle}
                                    />

                                </label>

                            </div>

                            <p style={{
                                color: "var(--text-secondary)",
                                fontSize: "13px"
                            }}>
                                Use the medication module to
                                manage prescriptions and dose
                                tracking. Care plan medication
                                guidance does not automatically
                                create or change prescriptions.
                            </p>

                            {formError && (
                                <p role="alert" style={{
                                    color: "#b91c1c"
                                }}>
                                    {formError}
                                </p>
                            )}

                            <div style={{
                                display: "flex",
                                gap: "12px",
                                marginTop: "20px"
                            }}>

                                <button type="submit">
                                    {saving
                                        ? "Saving..."
                                        : editingPlan
                                            ? "Update Care Plan"
                                            : "Save Care Plan"}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingPlan(null);
                                        setFormError("");
                                    }}
                                >
                                    Cancel
                                </button>

                            </div>

                        </fieldset>

                    </form>

                )}

                <section style={cardStyle}>

                    <h2 style={{ marginTop: 0 }}>
                        Patient Care Plans
                    </h2>

                    <div style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: "16px",
                        marginBottom: "24px"
                    }}>

                        <label>

                            Filter by Patient

                            <select
                                value={patientFilter}
                                onChange={e =>
                                    setPatientFilter(e.target.value)
                                }
                                style={inputStyle}
                            >

                                <option value="">
                                    All assigned patients
                                </option>

                                {mothers.map(mother => (

                                    <option
                                        key={mother.id}
                                        value={String(mother.id)}
                                    >
                                        {mother.fullName}
                                    </option>

                                ))}

                            </select>

                        </label>

                        <label>

                            Filter by Status

                            <select
                                value={statusFilter}
                                onChange={e =>
                                    setStatusFilter(e.target.value)
                                }
                                style={inputStyle}
                            >

                                <option value="">All statuses</option>
                                <option value="active">Active</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>

                            </select>

                        </label>

                    </div>

                    {loading ? (

                        <p role="status">Loading care plans...</p>

                    ) : error ? (

                        <p>Care plans are unavailable.</p>

                    ) : visiblePlans.length === 0 ? (

                        <p>No care plans found.</p>

                    ) : (

                        <div style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px"
                        }}>

                            {visiblePlans.map(plan => (

                                <article
                                    key={plan.id}
                                    style={cardStyle}
                                >

                                    <div style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        flexWrap: "wrap",
                                        gap: "12px"
                                    }}>

                                        <div>

                                            <h3 style={{ margin: 0 }}>
                                                {plan.planTitle}
                                            </h3>

                                            <p>
                                                Patient: {
                                                    plan.mother?.fullName ||
                                                    "Unavailable"
                                                }
                                            </p>

                                        </div>

                                        <span style={{
                                            ...statusStyle(getStatus(plan)),
                                            padding: "6px 14px",
                                            borderRadius: "20px",
                                            fontWeight: "600"
                                        }}>
                                            {plan.status || "Unknown"}
                                        </span>

                                    </div>

                                    <div style={{
                                        display: "grid",
                                        gridTemplateColumns:
                                            "repeat(auto-fit, minmax(220px, 1fr))",
                                        gap: "16px"
                                    }}>

                                        {instructionFields.map(
                                            ([key, label]) => (

                                                <div key={key}>

                                                    <strong>{label}</strong>

                                                    <p style={{
                                                        whiteSpace: "pre-wrap",
                                                        overflowWrap: "anywhere"
                                                    }}>
                                                        {plan[key] ||
                                                            "Not specified"}
                                                    </p>

                                                </div>
                                            )
                                        )}

                                    </div>

                                    <p>
                                        <strong>Next Follow-Up: </strong>

                                        {plan.nextFollowUpDate ||
                                            "Not scheduled"}
                                    </p>

                                    {getStatus(plan) === "active" && (

                                        <div style={{
                                            display: "flex",
                                            flexWrap: "wrap",
                                            gap: "10px"
                                        }}>

                                            <button
                                                disabled={saving}
                                                onClick={() =>
                                                    startEdit(plan)
                                                }
                                            >
                                                Edit Plan
                                            </button>

                                            <button
                                                disabled={saving}
                                                onClick={() =>
                                                    changeStatus(
                                                        plan,
                                                        "Completed"
                                                    )
                                                }
                                            >
                                                Mark Completed
                                            </button>

                                            <button
                                                disabled={saving}
                                                onClick={() =>
                                                    changeStatus(
                                                        plan,
                                                        "Cancelled"
                                                    )
                                                }
                                            >
                                                Cancel Plan
                                            </button>

                                        </div>

                                    )}

                                </article>

                            ))}

                        </div>

                    )}

                </section>

            </div>

        </DashboardLayout>
    );
}

export default CarePlans;
