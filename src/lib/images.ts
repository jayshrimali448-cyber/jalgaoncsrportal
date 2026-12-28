import hero from "@/assets/hero.jpg.asset.json";
import lab from "@/assets/lab.jpg.asset.json";
import skills from "@/assets/skills.jpg.asset.json";
import trees from "@/assets/trees.jpg.asset.json";
import water from "@/assets/water.jpg.asset.json";

export const heroImage = hero.url;
const storyImages: Record<string, string> = {
  lab: lab.url,
  skills: skills.url,
  trees: trees.url,
  water: water.url,
};
export const STORY_IMAGE_KEYS = ["lab", "skills", "trees", "water"];
export const storyImage = (key: string) => storyImages[key] ?? lab.url;
