import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSessionStore } from "@/core/auth";
import { AccountPage } from "./AccountPage";

const post = vi.fn();
vi.mock("@/core/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/core/auth")>()),
  http: { post: (...args: unknown[]) => post(...args) },
}));
vi.mock("@/shared/layout/PageTitle", () => ({
  PageTitle: ({ title }: { title: string }) => <h1>{title}</h1>,
}));

const user = {
  user_id: 5,
  first_name: "Ana",
  last_name: "Lopez",
  email: "ana@example.com",
  country_id: 2,
  user_type: "staff",
  role: 1,
  permissions: [],
  mobile: "61234567",
  dob: "1990-02-03",
  gender: "female",
  employee_position_name: "Cashier",
};

function show() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AccountPage />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  post.mockReset();
  useSessionStore.setState({ user });
});

describe("Account Settings", () => {
  it("starts on the profile with the person's details", () => {
    show();
    expect(screen.getByText("ana@example.com")).toBeInTheDocument();
    expect(screen.getByText("Panama")).toBeInTheDocument();
    expect(screen.getByText("Cashier")).toBeInTheDocument();
  });

  it("hides the staff-only details from a vendor", () => {
    useSessionStore.setState({ user: { ...user, user_type: "vendor" } });
    show();
    expect(screen.queryByText("Employee Position")).not.toBeInTheDocument();
    expect(screen.queryByText("Date of Birth")).not.toBeInTheDocument();
  });

  it("changes the password through the server", async () => {
    post.mockResolvedValue({ status: true, message: "Password has been changed successfully." });
    show();
    await userEvent.click(screen.getByRole("button", { name: /security/i }));
    await userEvent.type(screen.getByLabelText(/current password/i), "Old#pass1");
    await userEvent.type(screen.getByLabelText(/^new password/i), "New#pass1");
    await userEvent.type(screen.getByLabelText(/confirm password/i), "New#pass1");
    await userEvent.click(screen.getByRole("button", { name: "Change Password" }));
    await vi.waitFor(() => expect(post).toHaveBeenCalled());
    expect(post).toHaveBeenCalledWith("change_password", {
      current_password: "Old#pass1",
      password: "New#pass1",
      password_confirmation: "New#pass1",
    });
  });

  it("does not call the server when the passwords differ", async () => {
    show();
    await userEvent.click(screen.getByRole("button", { name: /security/i }));
    await userEvent.type(screen.getByLabelText(/current password/i), "Old#pass1");
    await userEvent.type(screen.getByLabelText(/^new password/i), "New#pass1");
    await userEvent.type(screen.getByLabelText(/confirm password/i), "Different#1");
    await userEvent.click(screen.getByRole("button", { name: "Change Password" }));
    expect(await screen.findByText("Passwords do not match")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("saves a new name and keeps it in the session", async () => {
    post.mockResolvedValue({
      status: true,
      profile: {
        first_name: "Mia",
        last_name: "Lopez",
        image_name: null,
        dir_name: null,
        profile_image: null,
      },
    });
    show();
    const first = screen.getByLabelText(/^first name/i);
    await userEvent.clear(first);
    await userEvent.type(first, "Mia");
    await userEvent.click(screen.getByRole("button", { name: "Update Profile" }));
    await vi.waitFor(() => expect(post).toHaveBeenCalled());
    expect(post).toHaveBeenCalledWith("account/profile", {
      first_name: "Mia",
      last_name: "Lopez",
      image_name: "",
      dir_name: "",
    });
    await vi.waitFor(() => expect(useSessionStore.getState().user?.first_name).toBe("Mia"));
  });

  it("does not save an empty name", async () => {
    show();
    await userEvent.clear(screen.getByLabelText(/^first name/i));
    await userEvent.click(screen.getByRole("button", { name: "Update Profile" }));
    expect(await screen.findByText("First name is required")).toBeInTheDocument();
    expect(post).not.toHaveBeenCalled();
  });

  it("locks a vendor's name", () => {
    useSessionStore.setState({ user: { ...user, user_type: "vendor" } });
    show();
    expect(screen.getByLabelText(/^first name/i)).toBeDisabled();
    expect(screen.getByLabelText(/^last name/i)).toBeDisabled();
  });
});
