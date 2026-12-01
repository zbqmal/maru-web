import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AppShell from "../app-shell";
import type { AuthUser } from "@/lib/api/auth";

jest.mock("../sidebar", () => ({
  __esModule: true,
  default: ({ className, onNavigate }: { className?: string; onNavigate?: () => void }) => (
    <aside data-testid="sidebar" className={className}>
      <a href="/calendar" onClick={onNavigate}>
        달력 보기
      </a>
    </aside>
  ),
}));

jest.mock("../top-nav", () => ({
  __esModule: true,
  default: ({ onOpenMenu }: { onOpenMenu?: () => void }) => (
    <button type="button" onClick={onOpenMenu}>
      메뉴 열기
    </button>
  ),
}));

const currentUser: AuthUser = {
  id: "u1",
  name: "홍길동",
  email: "user@example.com",
  birthday: null,
  profileImageKey: null,
  createdAt: "",
  updatedAt: "",
};

const renderShell = () =>
  render(
    <AppShell currentUser={currentUser}>
      <p>본문</p>
    </AppShell>
  );

describe("AppShell", () => {
  it("renders the persistent sidebar only from the md breakpoint up", () => {
    renderShell();

    const sidebars = screen.getAllByTestId("sidebar");
    expect(sidebars).toHaveLength(1);
    expect(sidebars[0]).toHaveClass("hidden", "md:flex");
    expect(screen.queryByRole("dialog", { name: "메뉴" })).not.toBeInTheDocument();
    expect(screen.getByText("본문")).toBeInTheDocument();
  });

  it("opens the navigation drawer from the menu button and closes it with the close button", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "메뉴 열기" }));
    const drawer = screen.getByRole("dialog", { name: "메뉴" });
    expect(within(drawer).getByTestId("sidebar")).toBeInTheDocument();

    await user.click(within(drawer).getByRole("button", { name: "메뉴 닫기" }));
    expect(screen.queryByRole("dialog", { name: "메뉴" })).not.toBeInTheDocument();
  });

  it("closes the drawer on Escape and after following a link", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "메뉴 열기" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "메뉴" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "메뉴 열기" }));
    const drawer = screen.getByRole("dialog", { name: "메뉴" });
    await user.click(within(drawer).getByText("달력 보기"));
    expect(screen.queryByRole("dialog", { name: "메뉴" })).not.toBeInTheDocument();
  });
});
