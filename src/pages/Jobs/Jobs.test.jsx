import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Jobs from "./Jobs";

vi.mock("../../components/jobs/JobCard/JobCard", () => ({
  default: ({ job }) => <article data-testid="job-card">{job.id} — {job.title} — {job.company} — {job.location}</article>,
}));

function renderJobs() {
  render(
    <MemoryRouter>
      <Jobs />
    </MemoryRouter>,
  );
}

function visibleJobIds() {
  return screen.getAllByTestId("job-card").map((card) =>
    card.textContent.split(" — ")[0],
  );
}

describe("Jobs listing", () => {
  it.each([
    ["React Developer", "JOB-001"],
    ["Tech Studio", "JOB-004"],
    ["Córdoba", "JOB-004"],
  ])("searches by title, company or location: %s", async (query, expectedId) => {
    const user = userEvent.setup();
    renderJobs();

    await user.type(screen.getByRole("searchbox", { name: "Search jobs" }), query);

    expect(visibleJobIds()).toEqual([expectedId]);
  });

  it("filters by work mode, experience, salary and combined criteria", async () => {
    const user = userEvent.setup();
    renderJobs();

    await user.selectOptions(screen.getByLabelText("Work mode"), "onsite");
    await user.selectOptions(screen.getByLabelText("Experience"), "semisenior");
    await user.click(screen.getByLabelText("Only jobs with salary"));
    expect(visibleJobIds()).toEqual(["JOB-004"]);

    await user.selectOptions(screen.getByLabelText("Work mode"), "remote");
    expect(screen.getByRole("heading", { name: "No jobs found" })).toBeTruthy();
  });

  it("clears filters and shows the complete listing again", async () => {
    const user = userEvent.setup();
    renderJobs();

    await user.type(screen.getByRole("searchbox", { name: "Search jobs" }), "nothing matches");
    expect(screen.getByRole("heading", { name: "No jobs found" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Reset filters" }));

    expect(visibleJobIds()).toHaveLength(5);
    expect(screen.getByLabelText("Sort by").value).toBe("recent");
  });

  it.each([
    ["recent", ["JOB-002", "JOB-003", "JOB-004", "JOB-001", "JOB-005"]],
    ["oldest", ["JOB-005", "JOB-001", "JOB-004", "JOB-003", "JOB-002"]],
    ["title", ["JOB-002", "JOB-005", "JOB-003", "JOB-001", "JOB-004"]],
    ["salary", ["JOB-004", "JOB-002", "JOB-003", "JOB-001", "JOB-005"]],
  ])("orders filtered results using %s", async (order, expected) => {
    const user = userEvent.setup();
    renderJobs();

    await user.selectOptions(screen.getByRole("combobox", { name: "Sort by" }), order);
    expect(visibleJobIds()).toEqual(expected);

    await user.selectOptions(screen.getByLabelText("Work mode"), "remote");
    expect(visibleJobIds()).toEqual(
      expected.filter((jobId) => ["JOB-001", "JOB-003", "JOB-005"].includes(jobId)),
    );
  });

  it("shows an announced empty state when the search has no matches", async () => {
    const user = userEvent.setup();
    renderJobs();

    await user.type(screen.getByRole("searchbox", { name: "Search jobs" }), "zz-no-match");
    expect(screen.getByText("0 jobs found")).toBeTruthy();
    expect(within(screen.getByRole("heading", { name: "No jobs found" }).parentElement)
      .getByRole("button", { name: "Reset filters" })).toBeTruthy();
  });
});
