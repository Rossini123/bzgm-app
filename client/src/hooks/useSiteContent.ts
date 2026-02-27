import { useQuery } from "@tanstack/react-query";
import type { SiteContent } from "@shared/schema";

export function useSiteContent() {
  const { data: allContent = [], isLoading } = useQuery<SiteContent[]>({
    queryKey: ["site-content"],
    queryFn: async () => {
      const response = await fetch("/api/site-content");
      if (!response.ok) return [];
      return response.json();
    },
    staleTime: 5 * 60 * 1000,
  });

  const getContent = (sectionKey: string, fallback: string = ""): string => {
    const item = allContent.find((c) => c.sectionKey === sectionKey);
    return item?.content || fallback;
  };

  const getContentByCategory = (category: string): SiteContent[] => {
    return allContent.filter((c) => c.category === category);
  };

  return {
    allContent,
    isLoading,
    getContent,
    getContentByCategory,
  };
}
