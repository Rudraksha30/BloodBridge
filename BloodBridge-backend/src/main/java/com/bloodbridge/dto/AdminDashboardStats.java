package com.bloodbridge.dto;

public class AdminDashboardStats {

	private long totalDonors;
	private long totalHospitals;
	private long pendingHospitals;
	private long pendingAppeals;
	private long completedDonations;

	public long getTotalDonors() {
		return totalDonors;
	}

	public void setTotalDonors(long totalDonors) {
		this.totalDonors = totalDonors;
	}

	public long getTotalHospitals() {
		return totalHospitals;
	}

	public void setTotalHospitals(long totalHospitals) {
		this.totalHospitals = totalHospitals;
	}

	public long getPendingHospitals() {
		return pendingHospitals;
	}

	public void setPendingHospitals(long pendingHospitals) {
		this.pendingHospitals = pendingHospitals;
	}

	public long getPendingAppeals() {
		return pendingAppeals;
	}

	public void setPendingAppeals(long pendingAppeals) {
		this.pendingAppeals = pendingAppeals;
	}

	public long getCompletedDonations() {
		return completedDonations;
	}

	public void setCompletedDonations(long completedDonations) {
		this.completedDonations = completedDonations;
	}
}