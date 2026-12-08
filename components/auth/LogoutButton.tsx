import { signOutAction } from "@/components/auth/actions";

export function LogoutButton() {
  return (
    <form action={signOutAction}>
      <button
        type="submit"
        className="w-full rounded-card px-3 py-2 text-left text-sm text-paper-400 hover:bg-base-800 hover:text-paper-100"
      >
        Log out
      </button>
    </form>
  );
}
