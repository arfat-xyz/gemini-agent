"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("search") || "");

  useEffect(() => {
    const timeout = setTimeout(() => {
      const url = new URL(window.location.href);

      if (value) url.searchParams.set("search", value);
      else url.searchParams.delete("search");

      url.searchParams.set("page", "1");
      router.push(url.toString());
      router.refresh();
    }, 500);

    return () => clearTimeout(timeout);
  }, [value]);

  return (
    <Input
      placeholder="Search products..."
      value={value}
      onChange={e => setValue(e.target.value)}
      className="w-full max-w-md"
    />
  );
}
