import StoreHeader from "../../components/storefront/StoreHeader";
import HeroSection from "../../components/storefront/HeroSection";
import CategorySection from "../../components/storefront/CategorySection";
import FeaturedProducts from "../../components/storefront/FeaturedProducts";
import AboutSection from "../../components/storefront/AboutSection";
import StoreFooter from "../../components/storefront/StoreFooter";

import { FaLeaf, FaShieldAlt, FaTruck } from "react-icons/fa";

const features = [
  {
    icon: <FaLeaf />,
    title: "منتجات طبيعية",
    description: "نهتم باختيار منتجاتنا بعناية.",
  },
  {
    icon: <FaShieldAlt />,
    title: "جودة نعتز بها",
    description: "اهتمام بالتفاصيل وجودة الاختيار.",
  },
  {
    icon: <FaTruck />,
    title: "توصيل حتى بابك",
    description: "نسعى لتوفير تجربة طلب مريحة.",
  },
];

function Home() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <HeroSection />

        {/* Store Features */}
        <section className="border-b border-[#C5A45E]/20 bg-white">
          <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 md:grid-cols-3 lg:px-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex items-center justify-center gap-4"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5F0E7] text-xl text-[#A98A49]">
                  {feature.icon}
                </div>

                <div>
                  <h3 className="mb-1 font-[Amiri] text-xl font-bold text-[#10251C]">
                    {feature.title}
                  </h3>

                  <p className="text-sm text-[#777D73]">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <CategorySection />

        <FeaturedProducts />

        <AboutSection />
      </main>

      <StoreFooter />
    </div>
  );
}

export default Home;
