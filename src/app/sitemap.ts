import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${profile.url}/`, priority: 1 }, { url: `${profile.url}/portfolio`, priority: 0.9 }, { url: `${profile.url}/resume.pdf`, priority: 0.6 }];
}
