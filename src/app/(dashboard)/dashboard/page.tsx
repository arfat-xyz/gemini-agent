import { metaDataGeneratorForNormalPage } from "@/lib/generate-meta";
export const metadata = metaDataGeneratorForNormalPage(
  "Dashboard - Arfat",
  "Your Productivity Dashboard on Arfat.",
);
const page = async () => {
  return (
    <div className="container mx-auto grid grid-cols-1 gap-6 p-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"></div>
  );
};

export default page;
