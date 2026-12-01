import HomePage from "../page";
import { homeDescription, homeTitle, pageMetadata } from "@/lib/seo";

export const metadata = { ...pageMetadata("Mobilier la comandă", homeDescription, "/"), title: { absolute: homeTitle } };
export const dynamic = "force-dynamic";

export default HomePage;
