import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "@/shared/ui/Layout";
import { HomePage } from "@/features/home/HomePage";
import { PathwaysLibraryPage } from "@/features/pathways/PathwaysLibraryPage";
import { PathwayPage } from "@/features/pathways/PathwayPage";
import { ExplorationPage } from "@/features/explorations/ExplorationPage";
import { FaqPage } from "@/features/faq/FaqPage";
import { ContributePage } from "@/features/contribute/ContributePage";
import { NotFoundPage } from "@/features/not-found/NotFoundPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pathways" element={<PathwaysLibraryPage />} />
          <Route path="/pathways/:slug" element={<PathwayPage />} />
          <Route path="/pathways/:slug/explore" element={<ExplorationPage />} />
          <Route path="/pathways/:slug/:stepId" element={<PathwayPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contribute" element={<ContributePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
