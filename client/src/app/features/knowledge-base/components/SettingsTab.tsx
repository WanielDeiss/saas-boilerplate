import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Switch } from "@/shared/components/ui/switch";
import { Save } from "lucide-react";

export function SettingsTab() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold">Knowledge Base Settings</h2>
          <p className="text-muted-foreground">Configure your knowledge base</p>
        </div>
        <Button>
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>General Settings</CardTitle>
          <CardDescription>Basic configuration for your knowledge base</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="public">Public Access</Label>
              <p className="text-sm text-muted-foreground">Allow anyone to view your knowledge base</p>
            </div>
            <Switch id="public" />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="search">Enable Search</Label>
              <p className="text-sm text-muted-foreground">Allow users to search articles</p>
            </div>
            <Switch id="search" defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="comments">Enable Comments</Label>
              <p className="text-sm text-muted-foreground">Allow users to comment on articles</p>
            </div>
            <Switch id="comments" />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize the look of your knowledge base</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title">Site Title</Label>
            <Input id="title" placeholder="Knowledge Base" defaultValue="Help Center" />
          </div>

          <div>
            <Label htmlFor="description">Meta Description</Label>
            <Input
              id="description"
              placeholder="Description for SEO"
              defaultValue="Find answers to common questions and learn how to use our platform"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
