import { ApiError } from "@/core/api";
import { createNotifier, DEFAULT_ERROR_MESSAGE, errorMessage } from "./notifier";

describe("errorMessage", () => {
  it("reads ApiError, plain Error and backend error bodies", () => {
    expect(errorMessage(new ApiError("Unauthenticated.", 401))).toBe("Unauthenticated.");
    expect(errorMessage(new Error("boom"))).toBe("boom");
    expect(errorMessage({ message: "The email must be valid." })).toBe("The email must be valid.");
    expect(errorMessage("plain text")).toBe("plain text");
  });
  it("joins message arrays (validation lists)", () => {
    expect(errorMessage({ message: ["Name is required.", "Email is required."] })).toBe(
      "Name is required. Email is required.",
    );
  });
  it("falls back instead of showing a blank toast", () => {
    expect(errorMessage(undefined)).toBe(DEFAULT_ERROR_MESSAGE);
    expect(errorMessage(new Error("  "))).toBe(DEFAULT_ERROR_MESSAGE);
    expect(errorMessage({}, "Custom")).toBe("Custom");
  });
});

describe("createNotifier", () => {
  const make = () => {
    const fns = { success: vi.fn(), error: vi.fn(), info: vi.fn() };
    return { fns, notifier: createNotifier(fns as never) };
  };
  it("routes success and error to the right toast", () => {
    const { fns, notifier } = make();
    notifier.success("Saved");
    notifier.error(new ApiError("Nope", 500));
    expect(fns.success).toHaveBeenCalledWith("Saved");
    expect(fns.error).toHaveBeenCalledWith("Nope", { duration: 6000 });
  });
  it("never passes an empty message to the toast", () => {
    const { fns, notifier } = make();
    notifier.error(undefined);
    expect(fns.error).toHaveBeenCalledWith(DEFAULT_ERROR_MESSAGE, { duration: 6000 });
  });
});
