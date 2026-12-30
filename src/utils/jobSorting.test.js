import { describe, expect, it } from "vitest";
import jobs from "../data/jobs";
import { sortJobs } from "./jobSorting";

describe("sortJobs", () => {
  it("sorts most recent first by publication date by default", () => {
    expect(sortJobs(jobs).map((job) => job.id)).toEqual([
      "JOB-002",
      "JOB-003",
      "JOB-004",
      "JOB-001",
      "JOB-005",
    ]);
  });

  it("sorts oldest first", () => {
    expect(sortJobs(jobs, "oldest").map((job) => job.id)).toEqual([
      "JOB-005",
      "JOB-001",
      "JOB-004",
      "JOB-003",
      "JOB-002",
    ]);
  });

  it("sorts titles A to Z with a stable ID tie-breaker", () => {
    expect(sortJobs(jobs, "title").map((job) => job.id)).toEqual([
      "JOB-002",
      "JOB-005",
      "JOB-003",
      "JOB-001",
      "JOB-004",
    ]);
  });

  it("sorts salary.max descending and leaves unsalaried jobs last", () => {
    expect(sortJobs(jobs, "salary").map((job) => job.id)).toEqual([
      "JOB-004",
      "JOB-002",
      "JOB-003",
      "JOB-001",
      "JOB-005",
    ]);
  });

  it("does not mutate the input array and keeps equal salary order deterministic", () => {
    const input = [jobs[4], jobs[0]];
    const output = sortJobs(input, "salary");

    expect(input).toEqual([jobs[4], jobs[0]]);
    expect(output.map((job) => job.id)).toEqual(["JOB-001", "JOB-005"]);
  });
});
