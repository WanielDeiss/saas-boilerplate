import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { Globe } from "lucide-react";
import { useLanguage } from "@/shared/hooks/use-language";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/shared/hooks/use-toast";
import { useAuth } from "@/shared/hooks/use-auth";

type Language = "en" | "de";

const languages: Record<Language, string> = {
  en: "English",
  de: "Deutsch",
};

export function LanguageSwitcher() {
  const { currentLanguage, changeLanguage } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  // Mutation to save language preference to user profile (only for authenticated users)
  const saveLanguageMutation = useMutation({
    mutationFn: async (locale: Language) => {
      const response = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale }),
      });
      if (!response.ok) {
        throw new Error("Failed to save language preference");
      }
      return response.json();
    },
    onSuccess: () => {
      // Invalidate user cache to update user.locale immediately
      queryClient.invalidateQueries({ queryKey: ['/api/auth/user'] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save language preference",
        variant: "destructive",
      });
    },
  });

  const handleLanguageChange = (lang: Language) => {
    // Change language immediately (i18n updates currentLanguage + localStorage)
    changeLanguage(lang);

    // Only save to database if user is authenticated
    if (isAuthenticated) {
      saveLanguageMutation.mutate(lang);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          data-testid="button-language-toggle"
          className="hover-elevate active-elevate-2"
        >
          <Globe className="h-5 w-5" />
          <span className="sr-only">Change language</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuRadioGroup
          value={currentLanguage}
          onValueChange={(value) => handleLanguageChange(value as Language)}
        >
          {(Object.keys(languages) as Language[]).map((lang) => (
            <DropdownMenuRadioItem
              key={lang}
              value={lang}
              data-testid={`language-option-${lang}`}
              className="hover-elevate active-elevate-2"
            >
              {languages[lang]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
