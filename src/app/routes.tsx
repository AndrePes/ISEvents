import { createBrowserRouter, Outlet } from "react-router";
import { AuthProvider } from "./lib/auth";
import { Root } from "./pages/Root";
import { HomePage } from "./pages/HomePage";
import { CatalogPage } from "./pages/CatalogPage";
import { SuccessPage } from "./pages/SuccessPage";
import { LoginPage } from "./pages/LoginPage";
import { ProvidersInfoPage } from "./pages/ProvidersInfoPage";
import { ProviderPage } from "./pages/ProviderPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    hydrateFallbackElement: <p role="status" className="page-width py-10">Seite wird geladen …</p>,
    children: [
      {
        path: "agb",
        lazy: async () => ({ Component: (await import("./pages/TermsPage")).TermsPage }),
      },
      {
        path: "impressum",
        lazy: async () => ({ Component: (await import("./pages/ImprintPage")).ImprintPage }),
      },
      {
        path: "datenschutz",
        lazy: async () => ({ Component: (await import("./pages/PrivacyPage")).PrivacyPage }),
      },
      {
        element: <AuthProvider><Outlet /></AuthProvider>,
        children: [
          { index: true, Component: HomePage },
          { path: "catalog", Component: CatalogPage },
          { path: "login", Component: LoginPage },
          { path: "anbieter", Component: ProvidersInfoPage },
          { path: "profile", Component: ProviderPage },
          { path: "success", Component: SuccessPage },
        ],
      },
    ],
  },
]);
