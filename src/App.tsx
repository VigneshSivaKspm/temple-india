import { Route, Routes } from "react-router-dom";
import { CatalogProvider } from "./context/CatalogContext.tsx";
import { Layout } from "./components/Layout.tsx";
import { HomePage } from "./pages/HomePage.tsx";
import { AboutPage } from "./pages/AboutPage.tsx";
import { ToursPage } from "./pages/ToursPage.tsx";
import { TourDetailPage } from "./pages/TourDetailPage.tsx";
import { AstrologersPage } from "./pages/AstrologersPage.tsx";
import { AstrologerDetailPage } from "./pages/AstrologerDetailPage.tsx";
import { ServicesPage } from "./pages/ServicesPage.tsx";
import { ServiceDetailPage } from "./pages/ServiceDetailPage.tsx";
import { BestHotelsPage } from "./pages/BestHotelsPage.tsx";
import { DestinationDetailPage } from "./pages/DestinationDetailPage.tsx";
import { HotelDetailPage } from "./pages/HotelDetailPage.tsx";
import { ContactPage } from "./pages/ContactPage.tsx";
import { LegalPage } from "./pages/LegalPage.tsx";
import { AdminPage } from "./pages/AdminPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import type { PublicCatalogData } from "./lib/types.ts";

export function App({ initialData }: { initialData: PublicCatalogData }) {
  return (
    <CatalogProvider initialData={initialData}>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pilgrimage-tours" element={<ToursPage />} />
          <Route path="/pilgrimage-tours/:tourSlug" element={<TourDetailPage />} />
          <Route path="/astrologers" element={<AstrologersPage />} />
          <Route
            path="/astrologers/:astrologerSlug"
            element={<AstrologerDetailPage />}
          />
          <Route path="/homam-pooja-services" element={<ServicesPage />} />
          <Route
            path="/homam-pooja-services/:serviceSlug"
            element={<ServiceDetailPage />}
          />
          <Route path="/best-hotels" element={<BestHotelsPage />} />
          <Route
            path="/best-hotels/:destinationSlug"
            element={<DestinationDetailPage />}
          />
          <Route
            path="/best-hotels/:destinationSlug/:hotelSlug"
            element={<HotelDetailPage />}
          />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy-policy" element={<LegalPage type="privacy" />} />
          <Route path="/terms" element={<LegalPage type="terms" />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </CatalogProvider>
  );
}
