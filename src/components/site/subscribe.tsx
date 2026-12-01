import { CircleCheck } from "lucide-react";
import { useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { subscribeSchema } from "@/lib/subscribe";
import { toast } from "sonner";

export function Subscribe(): ReactElement {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(ev: SyntheticEvent<HTMLFormElement>): Promise<void> {
    ev.preventDefault();
    const parsed = subscribeSchema.safeParse({ name, phone });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "נא לבדוק את הפרטים");
      return;
    }
    setSending(true);
    const { error } = await supabase.from("update_subscribers").insert(parsed.data);
    setSending(false);
    if (error !== null) {
      toast.error("משהו השתבש, נסו שוב");
      return;
    }
    setDone(true);
  }

  return (
    <section
      id="subscribe"
      className="scroll-mt-24 rounded-[2rem] border border-gold/30 bg-secondary/60 p-6 sm:p-10"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="font-display text-3xl font-bold">שלא תפספסו ערב</h2>
        <p className="mt-2 text-muted-foreground">
          השאירו שם וטלפון — נעדכן בהודעה קצרה לפני כל אירוע, בלי הצפה.
        </p>
      </div>

      {done ? (
        <p className="mt-8 flex items-center justify-center gap-2 text-lg font-medium text-primary">
          <CircleCheck className="size-5" />
          תודה! נרשמתם לעדכונים.
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            void onSubmit(e);
          }}
          className="mx-auto mt-7 grid max-w-2xl gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        >
          <div className="grid gap-2 text-right">
            <Label htmlFor="name">שם</Label>
            <Input
              id="name"
              value={name}
              maxLength={100}
              onChange={(e) => {
                setName(e.target.value);
              }}
              className="h-12 bg-card"
            />
          </div>
          <div className="grid gap-2 text-right">
            <Label htmlFor="phone">טלפון</Label>
            <Input
              id="phone"
              type="tel"
              dir="ltr"
              value={phone}
              maxLength={15}
              onChange={(e) => {
                setPhone(e.target.value);
              }}
              className="h-12 bg-card text-right"
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-6 font-semibold text-primary-foreground transition-transform hover:scale-[1.03] disabled:opacity-60"
          >
            {sending ? "שולח…" : "עדכנו אותי"}
          </button>
        </form>
      )}

      <p className="mt-4 text-center text-xs text-muted-foreground">
        המספר נשמר רק לעדכונים על אירועים, ואפשר לבקש להסיר בכל עת.
      </p>
    </section>
  );
}
