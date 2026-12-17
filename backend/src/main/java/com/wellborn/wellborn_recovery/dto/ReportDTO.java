package com.wellborn.wellborn_recovery.dto;

public class ReportDTO {

    private long totalDoctors;
    private long totalMothers;
    private long totalAppointments;
    private long totalAssessments;

    public ReportDTO() {
    }

    public ReportDTO(long totalDoctors,
                     long totalMothers,
                     long totalAppointments,
                     long totalAssessments) {
        this.totalDoctors = totalDoctors;
        this.totalMothers = totalMothers;
        this.totalAppointments = totalAppointments;
        this.totalAssessments = totalAssessments;
    }

    public long getTotalDoctors() {
        return totalDoctors;
    }

    public void setTotalDoctors(long totalDoctors) {
        this.totalDoctors = totalDoctors;
    }

    public long getTotalMothers() {
        return totalMothers;
    }

    public void setTotalMothers(long totalMothers) {
        this.totalMothers = totalMothers;
    }

    public long getTotalAppointments() {
        return totalAppointments;
    }

    public void setTotalAppointments(long totalAppointments) {
        this.totalAppointments = totalAppointments;
    }

    public long getTotalAssessments() {
        return totalAssessments;
    }

    public void setTotalAssessments(long totalAssessments) {
        this.totalAssessments = totalAssessments;
    }
}