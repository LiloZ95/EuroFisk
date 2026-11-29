import { lazy, Suspense } from "react";
import { BranchProvider, useBranch } from "./lib/BranchContext";
import { stripBranchFromPath } from "./lib/branches";
import { useT } from "./lib/branchCopy";
import { LangProvider } from "./lib/LangContext";
import { SiteLink, SiteRouter, useSiteLocation } from "./lib/siteRouter";
import Root from "./Root";

const MenuPage = lazy(() => import("./pages/MenuPage"));
const RosengardHomePage = lazy(() => import("./pages/RosengardHomePage"));
const SeafoodBoilPage = lazy(() => import("./pages/SeafoodBoilPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const FindPage = lazy(() => import("./pages/FindPage"));

function NotFoundPage() {
  const { pathFor } = useBranch();
  const t = useT();

  return (
    <main className="min-h-[70vh] pt-32 px-5 text-center">
      <h1 className="text-4xl mb-4">{t.notFoundTitle}</h1>
      <p className="text-muted-foreground mb-8">{t.notFoundSub}</p>
      <SiteLink to={pathFor()} className="inline-flex min-h-11 items-center rounded-lg bg-primary px-6 text-white font-semibold">
        {t.notFoundCta}
      </SiteLink>
    </main>
  );
}

function SiteRoutes() {
  const { pathname } = useSiteLocation();
  const pagePath = stripBranchFromPath(pathname);

  let page;
  if (pagePath === "/") page = <RosengardHomePage />;
  else if (pagePath === "/menu") page = <MenuPage />;
  else if (pagePath === "/seafood-boil") page = <SeafoodBoilPage />;
  else if (pagePath === "/om-oss" || pagePath === "/about") page = <AboutPage />;
  else if (pagePath === "/hitta-hit" || pagePath === "/find") page = <FindPage />;
  else page = <NotFoundPage />;

  return (
    <Root>
      <Suspense fallback={<div className="min-h-screen bg-background" aria-label="Loading page" />}>
        {page}
      </Suspense>
    </Root>
  );
}

export interface AppProps {
  initialPath?: string;
}

export default function App({ initialPath }: AppProps = {}) {
  return (
    <LangProvider initialPath={initialPath}>
      <SiteRouter initialPath={initialPath}>
        <BranchProvider>
          <SiteRoutes />
        </BranchProvider>
      </SiteRouter>
    </LangProvider>
  );
}
