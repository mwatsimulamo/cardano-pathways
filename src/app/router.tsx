import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "@/shared/ui/Layout";
import { HomePage } from "@/features/home/HomePage";
import { PathwayPage } from "@/features/pathways/PathwayPage";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/pathways/:slug" element={<PathwayPage />} />
          <Route path="/pathways/:slug/:stepId" element={<PathwayPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
