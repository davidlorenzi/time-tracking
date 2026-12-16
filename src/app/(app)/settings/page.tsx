import type { Metadata } from "next";

import { signOutAction } from "@/actions/auth";
import { SettingsForm } from "@/components/settings/settings-form";
import { Button } from "@/components/ui/button";
import { getSettingsRow } from "@/lib/data/settings";
import { resolveSettings } from "@/lib/settings-defaults";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const supabase = await createClient();
  const res = await getSettingsRow(supabase);

  return (
    <>
      <SettingsForm
        initial={resolveSettings(res.ok ? res.data : null)}
        loadError={res.ok ? null : res.error}
      />
      <form action={signOutAction} className="mt-6">
        <Button type="submit" variant="secondary">
          Sign out
        </Button>
      </form>
    </>
  );
}
