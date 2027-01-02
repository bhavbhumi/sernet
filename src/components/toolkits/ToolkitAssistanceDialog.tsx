import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAttribution } from "@/lib/leadAttribution";
import { submitToolkitAssistance } from "@/lib/toolkitAssistance.functions";
import type { Toolkit } from "@/lib/toolkits";

const interests = [
  "Investment Planning",
  "Mutual Funds",
  "Retirement Planning",
  "Insurance",
  "Tax Planning",
  "Estate Planning",
  "Other",
];

export function ToolkitAssistanceDialog({
  toolkit,
  open,
  onOpenChange,
}: {
  toolkit: Toolkit;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceInterest, setServiceInterest] = useState("Investment Planning");
  const [consent, setConsent] = useState(false);
  const submit = useServerFn(submitToolkitAssistance);
  const mutation = useMutation({
    mutationFn: submit,
    onSuccess: () => {
      window.__lovableEvents?.track?.("project.toolkit_assistance_requested", {
        toolkit_slug: toolkit.slug,
        category: toolkit.category.slug,
        file_type: toolkit.version.file_type,
      });
      toast.success("Your assistance request has been submitted.");
      setName("");
      setEmail("");
      setPhone("");
      setConsent(false);
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "Please try again.");
    },
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!consent || mutation.isPending) return;
    mutation.mutate({
      data: {
        toolkitSlug: toolkit.slug,
        name,
        email,
        phone,
        serviceInterest,
        consent: true,
        attribution: getAttribution(),
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Request assistance</DialogTitle>
          <DialogDescription>
            Ask for guidance about {toolkit.title}. Downloads remain free and no
            documents or financial records are needed.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="toolkit-name">Name</Label>
              <Input
                id="toolkit-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={120}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="toolkit-phone">Phone</Label>
              <Input
                id="toolkit-phone"
                type="tel"
                value={phone}
                onChange={(event) => setPhone(event.target.value)}
                required
                maxLength={32}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="toolkit-email">Email</Label>
            <Input
              id="toolkit-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              maxLength={200}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="toolkit-interest">Service interest</Label>
            <Select value={serviceInterest} onValueChange={setServiceInterest}>
              <SelectTrigger id="toolkit-interest">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {interests.map((interest) => (
                  <SelectItem key={interest} value={interest}>
                    {interest}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-start gap-3">
            <Checkbox
              id="toolkit-consent"
              checked={consent}
              onCheckedChange={(checked) => setConsent(checked === true)}
            />
            <Label
              htmlFor="toolkit-consent"
              className="text-sm font-normal leading-relaxed"
            >
              I agree to be contacted by SERNET about this toolkit and the
              selected service interest.
            </Label>
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={!consent || mutation.isPending}
          >
            {mutation.isPending ? "Submitting…" : "Request assistance"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
