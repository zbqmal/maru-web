import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApiError } from "@/lib/api/errors";
import { useActiveGroupStore } from "@/lib/store/active-group";
import DeleteAccountSection from "../delete-account-section";

const mockReplace = jest.fn();
const mockRefresh = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace, refresh: mockRefresh }),
}));

jest.mock("@/lib/api/profile", () => ({
  deleteAccount: jest.fn(),
}));

import { deleteAccount } from "@/lib/api/profile";

const mockDeleteAccount = deleteAccount as jest.MockedFunction<typeof deleteAccount>;

const renderSection = () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  queryClient.setQueryData(["profile", "me"], { id: "u1" });
  render(
    <QueryClientProvider client={queryClient}>
      <DeleteAccountSection />
    </QueryClientProvider>
  );
  return queryClient;
};

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "계정 삭제하기" }));
  return screen.getByRole("dialog");
};

describe("DeleteAccountSection", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useActiveGroupStore.setState({ activeGroupId: "g1" });
  });

  it("explains the consequences before deleting", async () => {
    const user = userEvent.setup();
    renderSection();

    await openDialog(user);

    expect(screen.getByText(/가장 먼저 가입한 멤버가 새 리더/)).toBeInTheDocument();
    expect(screen.getByText(/나 혼자 있는 그룹은 그룹 전체가 삭제/)).toBeInTheDocument();
    expect(mockDeleteAccount).not.toHaveBeenCalled();
  });

  it("requires a password", async () => {
    const user = userEvent.setup();
    renderSection();
    await openDialog(user);

    await user.click(screen.getByRole("button", { name: "계정 영구 삭제" }));

    expect(screen.getByRole("alert")).toHaveTextContent("비밀번호를 입력해 주세요.");
    expect(mockDeleteAccount).not.toHaveBeenCalled();
  });

  it("deletes the account, clears client state and goes to login", async () => {
    mockDeleteAccount.mockResolvedValue(undefined);
    const user = userEvent.setup();
    const queryClient = renderSection();
    await openDialog(user);

    await user.type(screen.getByLabelText(/비밀번호를 입력해 주세요/), "Str0ngPassword!");
    await user.click(screen.getByRole("button", { name: "계정 영구 삭제" }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith("/login"));
    expect(mockDeleteAccount.mock.calls[0][0]).toEqual({ password: "Str0ngPassword!" });
    expect(mockRefresh).toHaveBeenCalled();
    expect(queryClient.getQueryData(["profile", "me"])).toBeUndefined();
    expect(useActiveGroupStore.getState().activeGroupId).toBeNull();
  });

  it("shows a friendly message for a wrong password and stays on the page", async () => {
    mockDeleteAccount.mockRejectedValue(new ApiError("Password is incorrect.", 401, null));
    const user = userEvent.setup();
    renderSection();
    await openDialog(user);

    await user.type(screen.getByLabelText(/비밀번호를 입력해 주세요/), "wrong-password");
    await user.click(screen.getByRole("button", { name: "계정 영구 삭제" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("비밀번호가 올바르지 않아요.");
    expect(mockReplace).not.toHaveBeenCalled();
    expect(useActiveGroupStore.getState().activeGroupId).toBe("g1");
  });
});
