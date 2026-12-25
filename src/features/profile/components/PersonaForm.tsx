import * as React from "react";
import { User, Mail, AtSign, Briefcase, MapPin, Save } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { Button } from "@/shared/components/ui/button";

export interface ProfileFormData {
  fullName: string;
  username: string;
  email: string;
  headline: string;
  location: string;
  avatarUrl: string;
}

interface PersonaFormProps {
  formData: ProfileFormData;
  setFormData: React.Dispatch<React.SetStateAction<ProfileFormData>>;
  isSaving: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function PersonaForm({ formData, setFormData, isSaving, onSubmit }: PersonaFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="fullName" className="text-sm font-medium">
            Display name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
            <Input
              id="fullName"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="Your name"
              className="bg-card border-input pl-10 h-9 rounded-md"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="username" className="text-sm font-medium">
            Username
          </label>
          <div className="relative">
            <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
            <Input
              id="username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="Username"
              className="bg-card border-input pl-10 h-9 rounded-md font-(family-name:--font-geist-mono)"
            />
          </div>
        </div>
        <div className="space-y-1.5 md:col-span-2">
          <label htmlFor="headline" className="text-sm font-medium">
            About you
          </label>
          <div className="relative">
            <Briefcase className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
            <Input
              id="headline"
              value={formData.headline}
              onChange={(e) => setFormData({ ...formData, headline: e.target.value })}
              placeholder="Short bio"
              className="bg-card border-input pl-10 h-9 rounded-md"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="location" className="text-sm font-medium">
            Location
          </label>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/50" />
            <Input
              id="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="City or region"
              className="bg-card border-input pl-10 h-9 rounded-md"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground/30" />
            <Input
              id="email"
              value={formData.email}
              disabled
              className="bg-muted/30 border-border/40 pl-10 h-10 cursor-not-allowed opacity-80 rounded-md font-(family-name:--font-geist-mono) text-xs"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSaving} className="gap-2 px-4 h-9 rounded-md font-medium">
          <Save className="size-4" />
          {isSaving ? "Saving..." : "Save changes"}
        </Button>
      </div>
    </form>
  );
}
