import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createUser,
  getCurrentUser,
  getUsers,
  loginUser,
  logoutUser,
  updateUserData,
  updateUserProfile,
} from "./authService";

const profile = {
  firstName: "Ada",
  lastName: "Lovelace",
  email: "  ADA@example.com ",
};

const application = {
  id: "app-1",
  jobId: "JOB-001",
  applicantName: "Ada Lovelace",
  email: "ada@example.com",
  coverLetter: "I am interested in this role.",
  resumeName: "resume.pdf",
  submittedAt: "2026-12-30T12:00:00.000Z",
  status: "pending",
};

describe("authService", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("normalizes email and creates a valid user", () => {
    const result = createUser(profile);

    expect(result.success).toBe(true);
    expect(result.user.profile.email).toBe("ada@example.com");
    expect(getUsers()["ada@example.com"]).toEqual(result.user);
  });

  it.each([
    [{ ...profile, email: "bad" }],
    [{ ...profile, firstName: " " }],
    [{ ...profile, lastName: "" }],
    [null],
  ])("rejects invalid user data", (invalidProfile) => {
    expect(createUser(invalidProfile).success).toBe(false);
    expect(getUsers()).toEqual({});
  });

  it("prevents duplicate accounts regardless of email case", () => {
    createUser(profile);

    expect(createUser({ ...profile, email: "Ada@Example.com" })).toEqual({
      success: false,
      message: "This email is already registered.",
    });
  });

  it("logs in with a known normalized email and restores the session", () => {
    createUser(profile);

    expect(loginUser(" ADA@EXAMPLE.COM ").success).toBe(true);
    expect(getCurrentUser().profile.firstName).toBe("Ada");
  });

  it("rejects malformed and unknown login email", () => {
    expect(loginUser("bad").success).toBe(false);
    expect(loginUser("missing@example.com")).toEqual({
      success: false,
      message: "Account not found.",
    });
  });

  it("rejects invalid stored account records", () => {
    localStorage.setItem(
      "job-finder-users",
      JSON.stringify({ "ada@example.com": { profile: {}, savedJobs: [], applications: [] } }),
    );
    localStorage.setItem("job-finder-session", "ada@example.com");

    expect(getCurrentUser()).toBeNull();
    expect(loginUser("ada@example.com").message).toBe(
      "Stored account data is invalid.",
    );
  });

  it("clears the active session on logout", () => {
    createUser(profile);
    loginUser(profile.email);

    expect(logoutUser()).toBe(true);
    expect(getCurrentUser()).toBeNull();
  });

  it("updates profile fields while preserving the normalized account email", () => {
    createUser(profile);

    const result = updateUserProfile("ada@example.com", {
      firstName: "Augusta",
      lastName: "King",
      email: "changed@example.com",
    });

    expect(result.user.profile).toMatchObject({
      firstName: "Augusta",
      lastName: "King",
      email: "ada@example.com",
    });
  });

  it("updates saved jobs and valid applications", () => {
    createUser(profile);

    expect(updateUserData("ada@example.com", { savedJobs: ["JOB-001"] }).success).toBe(true);
    expect(updateUserData("ada@example.com", { applications: [application] }).success).toBe(true);
    expect(getUsers()["ada@example.com"]).toMatchObject({
      savedJobs: ["JOB-001"],
      applications: [application],
    });
  });

  it.each([
    {},
    { savedJobs: ["", 4] },
    { applications: [{ ...application, status: "unknown" }] },
    { applications: [{ ...application, email: "bad" }] },
    { profile: { firstName: "no" } },
  ])("rejects invalid user data updates", (updates) => {
    createUser(profile);

    expect(updateUserData("ada@example.com", updates).success).toBe(false);
  });

  it("returns safe defaults for malformed JSON", () => {
    localStorage.setItem("job-finder-users", "{");

    expect(getUsers()).toEqual({});
    expect(getCurrentUser()).toBeNull();
  });

  it("handles localStorage read and write failures", () => {
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage unavailable");
    });
    expect(getCurrentUser()).toBeNull();
    getItem.mockRestore();

    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });
    expect(createUser(profile)).toMatchObject({ success: false });
    expect(loginUser("ada@example.com")).toMatchObject({ success: false });
  });
});
