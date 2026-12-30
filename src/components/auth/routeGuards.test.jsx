import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import AuthContext from "../../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import PublicRoute from "./PublicRoute";

function renderProtectedRoute(authenticated) {
  return render(
    <AuthContext.Provider value={{ isAuthenticated: authenticated }}>
      <MemoryRouter initialEntries={["/private"]}>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/private" element={<h1>Private page</h1>} />
          </Route>
          <Route path="/login" element={<h1>Login page</h1>} />
          <Route path="/" element={<h1>Dashboard page</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

function renderPublicRoute(authenticated) {
  return render(
    <AuthContext.Provider value={{ isAuthenticated: authenticated }}>
      <MemoryRouter initialEntries={["/login"]}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/login" element={<h1>Login page</h1>} />
          </Route>
          <Route path="/" element={<h1>Dashboard page</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("route guards", () => {
  it("redirects unauthenticated visitors from protected pages", () => {
    renderProtectedRoute(false);

    expect(screen.getByRole("heading", { name: "Login page" })).toBeTruthy();
  });

  it("allows authenticated visitors into protected pages", () => {
    renderProtectedRoute(true);

    expect(screen.getByRole("heading", { name: "Private page" })).toBeTruthy();
  });

  it("redirects authenticated visitors away from public auth routes", () => {
    renderPublicRoute(true);

    expect(screen.getByRole("heading", { name: "Dashboard page" })).toBeTruthy();
  });
});
