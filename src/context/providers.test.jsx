import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ApplicationsProvider from "./ApplicationsProvider";
import AuthProvider from "./AuthProvider";
import useApplications from "./useApplications";
import useAuth from "./useAuth";
import useSavedJobs from "./useSavedJobs";
import SavedJobsProvider from "./SavedJobsProvider";
import { createUser, getUsers, loginUser } from "../services/authService";

const email = "ada@example.com";
const validApplication = {
  jobId: "JOB-001",
  applicantName: "Ada Lovelace",
  email,
  coverLetter: "I would like to apply.",
  resumeName: "resume.pdf",
};

function Harness() {
  const { currentUser } = useAuth();
  const { savedJobIds, toggleSavedJob } = useSavedJobs();
  const { applications, submitApplication, updateApplicationStatus } = useApplications();

  return (
    <>
      <output aria-label="user">{JSON.stringify(currentUser)}</output>
      <output aria-label="saved jobs">{JSON.stringify(savedJobIds)}</output>
      <output aria-label="applications">{JSON.stringify(applications)}</output>
      <button onClick={() => toggleSavedJob("JOB-001")}>Toggle save</button>
      <button onClick={() => submitApplication(validApplication)}>Submit valid</button>
      <button onClick={() => submitApplication({ jobId: "JOB-002" })}>Submit invalid</button>
      <button onClick={() => submitApplication({ ...validApplication, jobId: "JOB-002" })}>
        Submit second
      </button>
      <button
        onClick={() => {
          const firstApplication = applications[0];
          if (firstApplication) updateApplicationStatus(firstApplication.id, "reviewed");
        }}
      >
        Mark reviewed
      </button>
      <button
        onClick={() => {
          const firstApplication = applications[0];
          if (firstApplication) updateApplicationStatus(firstApplication.id, "invalid");
        }}
      >
        Set invalid status
      </button>
    </>
  );
}

function renderProviders() {
  createUser({ firstName: "Ada", lastName: "Lovelace", email });
  loginUser(email);
  return render(
    <AuthProvider>
      <SavedJobsProvider>
        <ApplicationsProvider>
          <Harness />
        </ApplicationsProvider>
      </SavedJobsProvider>
    </AuthProvider>,
  );
}

describe("saved jobs and application providers", () => {
  it("adds and removes saved jobs and persists them through authService", async () => {
    renderProviders();

    fireEvent.click(screen.getByRole("button", { name: "Toggle save" }));
    await waitFor(() => expect(screen.getByLabelText("saved jobs").textContent).toBe('["JOB-001"]'));
    expect(getUsers()[email].savedJobs).toEqual(["JOB-001"]);

    fireEvent.click(screen.getByRole("button", { name: "Toggle save" }));
    await waitFor(() => expect(screen.getByLabelText("saved jobs").textContent).toBe("[]"));
    expect(getUsers()[email].savedJobs).toEqual([]);
  });

  it("prevents duplicate jobs and persists application status updates", async () => {
    renderProviders();

    fireEvent.click(screen.getByRole("button", { name: "Submit valid" }));
    await waitFor(() => expect(JSON.parse(screen.getByLabelText("applications").textContent)).toHaveLength(1));
    fireEvent.click(screen.getByRole("button", { name: "Submit valid" }));
    expect(JSON.parse(screen.getByLabelText("applications").textContent)).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Mark reviewed" }));
    await waitFor(() => expect(JSON.parse(screen.getByLabelText("applications").textContent)[0].status).toBe("reviewed"));
    expect(getUsers()[email].applications[0].status).toBe("reviewed");

    fireEvent.click(screen.getByRole("button", { name: "Set invalid status" }));
    expect(JSON.parse(screen.getByLabelText("applications").textContent)[0].status).toBe("reviewed");
  });

  it("rejects invalid applications and preserves earlier records on a new submission", async () => {
    renderProviders();

    fireEvent.click(screen.getByRole("button", { name: "Submit invalid" }));
    expect(screen.getByLabelText("applications").textContent).toBe("[]");

    fireEvent.click(screen.getByRole("button", { name: "Submit valid" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit second" }));
    await waitFor(() => expect(JSON.parse(screen.getByLabelText("applications").textContent)).toHaveLength(2));
    expect(getUsers()[email].applications.map((item) => item.jobId)).toEqual([
      "JOB-001",
      "JOB-002",
    ]);
  });
});
