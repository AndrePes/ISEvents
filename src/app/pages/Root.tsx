import { Outlet, ScrollRestoration } from "react-router";
import { CookieNoticeProvider } from "../components/CookieNotice";

export function Root() {
  return (
    <CookieNoticeProvider>
      <Outlet />
      <ScrollRestoration />
    </CookieNoticeProvider>
  );
}
